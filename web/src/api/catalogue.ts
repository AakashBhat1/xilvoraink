import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useSuspenseQueries,
  useSuspenseQuery,
} from '@tanstack/react-query';
import {
  MAX_PAGE_SIZE,
  type CatalogueRecord,
  type CatalogueResource,
  type CatalogueStats,
} from '@xilvoraink/contracts';
import type {
  SearchFilters,
  SearchResultItem,
  SearchSuggestion,
  SortOption,
} from '../types/search';
import { ApiError, apiGet } from './client';

async function fetchAll<R extends CatalogueResource>(
  resource: R,
  signal: AbortSignal,
): Promise<CatalogueRecord<R>[]> {
  const fetchPage = (page: number) =>
    apiGet<CatalogueRecord<R>[]>(
      `/${resource}`,
      new URLSearchParams({ page: String(page), limit: String(MAX_PAGE_SIZE) }),
      signal,
    );

  const first = await fetchPage(1);
  const pageCount = Math.ceil((first.meta?.total ?? first.data.length) / MAX_PAGE_SIZE);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => fetchPage(index + 2)),
  );
  return [first, ...rest].flatMap((result) => result.data);
}

function listQuery<R extends CatalogueResource>(resource: R) {
  return queryOptions({
    queryKey: ['catalogue', resource] as const,
    queryFn: ({ signal }) => fetchAll(resource, signal),
  });
}

type CatalogueLists<R extends readonly CatalogueResource[]> = {
  -readonly [Index in keyof R]: CatalogueRecord<R[Index]>[];
};

/** Loads complete record lists in parallel. Suspends until all of them are available. */
export function useCatalogues<const R extends readonly CatalogueResource[]>(
  ...resources: R
): CatalogueLists<R> {
  const results = useSuspenseQueries({
    queries: resources.map((resource) => listQuery(resource)),
  });
  return results.map((result) => result.data) as unknown as CatalogueLists<R>;
}

/**
 * Subjects for the site header, footer and other chrome. Never suspends or throws, so navigation
 * keeps working while the catalogue is loading or unavailable.
 */
export function useSubjectsForNavigation(): CatalogueRecord<'subjects'>[] {
  const { data } = useQuery(listQuery('subjects'));
  return data ?? [];
}

/** One record by slug, or `undefined` when it does not exist. Suspends while loading. */
export function useCatalogueRecord<R extends CatalogueResource>(
  resource: R,
  slug: string | undefined,
): CatalogueRecord<R> | undefined {
  const { data } = useSuspenseQuery({
    queryKey: ['catalogue', resource, 'record', slug ?? null] as const,
    queryFn: async ({ signal }): Promise<CatalogueRecord<R> | null> => {
      if (!slug) {
        return null;
      }
      try {
        const { data: record } = await apiGet<CatalogueRecord<R>>(
          `/${resource}/${encodeURIComponent(slug)}`,
          undefined,
          signal,
        );
        return record;
      } catch (error: unknown) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
  return data ?? undefined;
}

export function findBySlug<T extends { slug: string }>(
  records: readonly T[],
  slug: string | undefined,
): T | undefined {
  return records.find((record) => record.slug === slug);
}

export function useCatalogueStats(): CatalogueStats {
  const { data } = useSuspenseQuery({
    queryKey: ['catalogue', 'stats'] as const,
    queryFn: async ({ signal }) => (await apiGet<CatalogueStats>('/stats', undefined, signal)).data,
  });
  return data;
}

function toSearchParams(
  filters: SearchFilters,
  sort: SortOption,
  page: number,
  limit: number,
): URLSearchParams {
  const params = new URLSearchParams({
    scope: filters.scope,
    sort,
    page: String(page),
    limit: String(limit),
  });
  const setText = (name: string, value: string | number | undefined) => {
    const text = value === undefined ? '' : String(value).trim();
    if (text) params.set(name, text);
  };
  setText('q', filters.query);
  setText('author', filters.authorQuery);
  setText('identifier', filters.doiOrIsbnQuery);
  setText('letter', filters.letter);
  setText('yearFrom', filters.yearFrom);
  setText('yearTo', filters.yearTo);
  filters.subjects.forEach((value) => params.append('subject', value));
  filters.accessModels.forEach((value) => params.append('access', value));
  filters.articleTypes.forEach((value) => params.append('articleType', value));
  filters.bookTypes.forEach((value) => params.append('bookType', value));
  filters.journalSlugs.forEach((value) => params.append('journal', value));
  filters.publicationTypes.forEach((value) => params.append('publicationType', value));
  filters.frequencies.forEach((value) => params.append('frequency', value));
  filters.locations.forEach((value) => params.append('location', value));
  return params;
}

/** Ranked server-side search. The previous page of results stays visible while the next loads. */
export function useCatalogueSearch(
  filters: SearchFilters,
  sort: SortOption,
  page: number,
  pageSize: number,
) {
  const params = toSearchParams(filters, sort, page, pageSize);
  const { data, isPending, isPlaceholderData, fetchStatus, error, refetch } = useQuery({
    queryKey: ['search', params.toString()] as const,
    queryFn: ({ signal }) => apiGet<SearchResultItem[]>('/search', params, signal),
    placeholderData: keepPreviousData,
  });
  return {
    items: data?.data ?? [],
    total: data?.meta?.total ?? 0,
    isPending,
    /** The items belong to the previous search while this one loads. */
    isUpdating: isPlaceholderData,
    isWaitingForConnection: fetchStatus === 'paused',
    error,
    refetch,
  };
}

export const MIN_SUGGESTION_LENGTH = 2;

/** Type-ahead suggestions; pass a debounced value. Failures simply show no suggestions. */
export function useSearchSuggestions(text: string, limit: number): SearchSuggestion[] {
  const query = text.trim();
  const { data } = useQuery({
    queryKey: ['search', 'suggestions', query.toLowerCase(), limit] as const,
    queryFn: async ({ signal }) =>
      (
        await apiGet<SearchSuggestion[]>(
          '/search/suggestions',
          new URLSearchParams({ q: query, limit: String(limit) }),
          signal,
        )
      ).data,
    enabled: query.length >= MIN_SUGGESTION_LENGTH,
    placeholderData: keepPreviousData,
  });
  return query.length >= MIN_SUGGESTION_LENGTH ? (data ?? []) : [];
}
