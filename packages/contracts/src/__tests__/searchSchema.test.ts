import { describe, expect, it } from 'vitest';
import {
  articleSchema,
  CATALOGUE_RESOURCE_NAMES,
  CATALOGUE_RESOURCES,
  catalogueListQuerySchema,
  MAX_PAGE_SIZE,
  searchQuerySchema,
  suggestionQuerySchema,
} from '../index';

describe('searchQuerySchema', () => {
  it('fills in defaults for an empty query', () => {
    expect(searchQuerySchema.parse({})).toEqual({
      q: '',
      scope: 'all',
      sort: 'relevance',
      subject: [],
      access: [],
      articleType: [],
      bookType: [],
      journal: [],
      publicationType: [],
      frequency: [],
      location: [],
      author: '',
      identifier: '',
      page: 1,
      limit: 20,
    });
  });

  it('accepts single and repeated filters, trims text and converts numbers', () => {
    const query = searchQuerySchema.parse({
      q: '  quantum  ',
      subject: 'physics',
      access: ['Open Access', 'Subscription'],
      yearFrom: '2024',
      maxPriceUsd: '49.5',
      letter: 'q',
      page: '3',
    });
    expect(query).toMatchObject({
      q: 'quantum',
      subject: ['physics'],
      access: ['Open Access', 'Subscription'],
      yearFrom: 2024,
      maxPriceUsd: 49.5,
      letter: 'q',
      page: 3,
    });
  });

  it.each([
    { scope: 'everything' },
    { subject: 'alchemy' },
    { subject: ['physics', 'alchemy'] },
    { access: 'Free' },
    { yearFrom: 'soon' },
    { maxPriceUsd: '-1' },
    { letter: 'ab' },
    { page: '0' },
    { limit: String(MAX_PAGE_SIZE + 1) },
    { q: 'x'.repeat(301) },
    { q: 'a\0b' },
    { author: '\0' },
    { identifier: '\0' },
    { journal: 'a\0' },
    { location: ['a\0'] },
  ])('rejects %o', (input) => {
    expect(searchQuerySchema.safeParse(input).success).toBe(false);
  });
});

describe('suggestionQuerySchema', () => {
  it('requires some text after trimming', () => {
    expect(suggestionQuerySchema.parse({ q: ' ai ' })).toEqual({ q: 'ai', limit: 8 });
    expect(suggestionQuerySchema.safeParse({ q: '   ' }).success).toBe(false);
    expect(suggestionQuerySchema.safeParse({ q: 'a\0b' }).success).toBe(false);
  });
});

describe('catalogue contracts', () => {
  it('names every list endpoint once', () => {
    expect(new Set(CATALOGUE_RESOURCE_NAMES).size).toBe(Object.keys(CATALOGUE_RESOURCES).length);
    expect(CATALOGUE_RESOURCES.articles).toBe(articleSchema);
  });

  it('limits page size', () => {
    expect(catalogueListQuerySchema.parse({})).toEqual({ page: 1, limit: 50 });
    expect(catalogueListQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
  });
});
