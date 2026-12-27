import type {
  CatalogueRecord,
  CatalogueResource,
  CatalogueStats,
  SearchQuery,
  SearchResultItem,
  SearchSuggestion,
} from '@xilvoraink/contracts';
import { notFound } from '../http/errors';
import type { CatalogueEntry, CatalogueRepository } from '../repositories/catalogueRepository';
import type { SearchRepository, SearchTerms } from '../repositories/searchRepository';

const MAX_QUERY_TOKENS = 16;

export interface CatalogueService {
  list<R extends CatalogueResource>(
    resource: R,
    page: { page: number; limit: number },
  ): Promise<{ records: CatalogueRecord<R>[]; total: number }>;
  find<R extends CatalogueResource>(
    resource: R,
    slug: string,
  ): Promise<CatalogueEntry<R> | undefined>;
  getBySlug<R extends CatalogueResource>(resource: R, slug: string): Promise<CatalogueRecord<R>>;
  getStats(): Promise<CatalogueStats>;
  search(query: SearchQuery): Promise<{ items: SearchResultItem[]; total: number }>;
  suggest(text: string, limit: number): Promise<SearchSuggestion[]>;
}

export function parseSearchTerms(text: string): SearchTerms {
  const phrase = text.trim().toLowerCase();
  const tokens = phrase
    .split(/\s+/)
    .filter((token) => token.length > 0 && token !== 'and')
    .slice(0, MAX_QUERY_TOKENS);
  const branches = /\s+or\s+/.test(phrase)
    ? phrase
        .split(/\s+or\s+/)
        .map((branch) => branch.trim())
        .filter((branch) => branch.length > 0)
        .slice(0, MAX_QUERY_TOKENS)
    : [];
  return { phrase, tokens, branches };
}

export function createCatalogueService(deps: {
  catalogueRepository: CatalogueRepository;
  searchRepository: SearchRepository;
}): CatalogueService {
  const { catalogueRepository, searchRepository } = deps;

  return {
    list: (resource, { page, limit }) =>
      catalogueRepository.list(resource, { limit, offset: (page - 1) * limit }),
    find: (resource, slug) => catalogueRepository.findBySlug(resource, slug),
    async getBySlug(resource, slug) {
      const entry = await catalogueRepository.findBySlug(resource, slug);
      if (!entry) {
        throw notFound('No published record matches this address.');
      }
      return entry.record;
    },
    getStats: () => catalogueRepository.getStats(),
    search: (query) => searchRepository.search(query, parseSearchTerms(query.q)),
    suggest: (text, limit) => searchRepository.suggest(text.trim().toLowerCase(), limit),
  };
}
