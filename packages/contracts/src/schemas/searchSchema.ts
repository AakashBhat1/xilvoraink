import { z } from 'zod';
import {
  accessModelSchema,
  articleTypeSchema,
  bookTypeSchema,
  journalFrequencySchema,
  MAX_PAGE_SIZE,
  publicationTypeSchema,
  subjectSlugSchema,
} from './catalogueSchema';

export const SEARCH_SCOPES = [
  'all',
  'articles',
  'journals',
  'books',
  'chapters',
  'proceedings',
  'authors',
  'topics',
] as const;

export const SORT_OPTIONS = [
  'relevance',
  'newest',
  'oldest',
  'title-asc',
  'title-desc',
  'most-cited',
] as const;

export const searchScopeSchema = z.enum(SEARCH_SCOPES);
export const sortOptionSchema = z.enum(SORT_OPTIONS);

/** Repeatable query parameters (`?subject=a&subject=b`) arrive as a string or an array of strings. */
const repeated = <T extends z.ZodType>(item: T) =>
  z
    .union([z.array(item).max(50), item.transform((value) => [value])])
    .optional()
    .transform((value) => (value ?? []) as z.output<T>[]);

/** Free text for a query. PostgreSQL rejects null characters, so they are refused here. */
const queryText = (max: number) =>
  z
    .string()
    .max(max)
    .refine((value) => !value.includes('\0'), 'Must not contain null characters');

const text = (max: number) =>
  queryText(max)
    .transform((value) => value.trim())
    .optional()
    .transform((value) => value ?? '');

const year = z.coerce.number().int().min(1000).max(3000).optional();

export const searchQuerySchema = z.object({
  q: text(300),
  scope: searchScopeSchema.default('all'),
  sort: sortOptionSchema.default('relevance'),
  subject: repeated(subjectSlugSchema),
  access: repeated(accessModelSchema),
  articleType: repeated(articleTypeSchema),
  bookType: repeated(bookTypeSchema),
  journal: repeated(queryText(200).min(1)),
  publicationType: repeated(publicationTypeSchema),
  frequency: repeated(journalFrequencySchema),
  location: repeated(queryText(200).min(1)),
  yearFrom: year,
  yearTo: year,
  maxPriceUsd: z.coerce.number().min(0).max(1_000_000).optional(),
  author: text(200),
  identifier: text(200),
  letter: z
    .string()
    .regex(/^([A-Za-z]|all)$/i)
    .optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

export const searchResultItemSchema = z.object({
  entityType: z.enum(['article', 'journal', 'book', 'chapter', 'proceedings', 'author', 'subject']),
  id: z.string(),
  slug: z.string(),
  url: z.string(),
  title: z.string(),
  subtitle: z.string(),
  snippet: z.string(),
  year: z.number().int().optional(),
  accessModel: accessModelSchema.optional(),
  badgeLabel: z.string(),
  subjectSlugs: z.array(subjectSlugSchema),
  citationsCount: z.number().optional(),
  relevanceScore: z.number(),
});

export const suggestionQuerySchema = z.object({
  q: queryText(200)
    .transform((value) => value.trim())
    .pipe(z.string().min(1)),
  limit: z.coerce.number().int().min(1).max(20).default(8),
});

export const searchSuggestionSchema = z.object({
  label: z.string(),
  category: z.string(),
  to: z.string(),
});

export type SearchScope = z.infer<typeof searchScopeSchema>;
export type SortOption = z.infer<typeof sortOptionSchema>;
export type SearchQuery = z.output<typeof searchQuerySchema>;
export type SearchResultItem = z.infer<typeof searchResultItemSchema>;
export type SearchSuggestion = z.infer<typeof searchSuggestionSchema>;
