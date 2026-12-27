import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, RotateCcw } from 'lucide-react';
import { useCatalogueSearch, useCatalogues } from '../api/catalogue';
import type {
  AccessModel,
  ArticleType,
  BookType,
  SubjectSlug,
} from '../types/publishing';
import type {
  FilterGroup,
  SearchFilters,
  SearchResultItem,
  SearchScope,
  SortOption,
} from '../types/search';
import { DEFAULT_SEARCH_FILTERS } from '../utils/searchEngine';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { GlobalSearch } from '../components/search/GlobalSearch';
import { AdvancedSearch } from '../components/search/AdvancedSearch';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { SortDropdown } from '../components/search/SortDropdown';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

const PAGE_SIZE = 10;

const VALID_SCOPES: SearchScope[] = [
  'all',
  'articles',
  'journals',
  'books',
  'chapters',
  'proceedings',
  'authors',
  'topics',
];

const VALID_SORTS: SortOption[] = [
  'relevance',
  'newest',
  'oldest',
  'title-asc',
  'title-desc',
  'most-cited',
];

const ACCESS_MODELS: AccessModel[] = ['Open Access', 'Hybrid OA', 'Subscription'];
const ARTICLE_TYPES: ArticleType[] = [
  'Original Research',
  'Review Article',
  'Systematic Review',
  'Short Communication',
  'Case Study',
  'Editorial',
  'Perspective',
];
const BOOK_TYPES: BookType[] = [
  'Monograph',
  'Edited Volume',
  'Textbook',
  'Reference Work',
  'Handbook',
];

function parseListParam(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseIntParam(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function getEntityLabel(type: SearchResultItem['entityType']): string {
  switch (type) {
    case 'article':
      return 'Article';
    case 'journal':
      return 'Journal';
    case 'book':
      return 'Book';
    case 'chapter':
      return 'Book Chapter';
    case 'proceedings':
      return 'Proceedings';
    case 'author':
      return 'Author / Editor';
    case 'subject':
      return 'Subject Hub';
  }
}

export function SearchResultsPage() {
  const [allSubjects] = useCatalogues('subjects');
  const [searchParams, setSearchParams] = useSearchParams();

  const rawScope = searchParams.get('scope') ?? 'all';
  const scope: SearchScope = VALID_SCOPES.includes(rawScope as SearchScope)
    ? (rawScope as SearchScope)
    : 'all';

  const rawSort = searchParams.get('sort') ?? 'relevance';
  const sort: SortOption = VALID_SORTS.includes(rawSort as SortOption)
    ? (rawSort as SortOption)
    : 'relevance';

  const page = Math.max(1, parseIntParam(searchParams.get('page')) ?? 1);

  const filters: SearchFilters = useMemo(() => {
    const subjects = parseListParam(searchParams.get('subject')).filter((s) =>
      allSubjects.some((sub) => sub.slug === s),
    ) as SubjectSlug[];
    const accessModels = parseListParam(searchParams.get('access')).filter((a) =>
      ACCESS_MODELS.includes(a as AccessModel),
    ) as AccessModel[];
    const articleTypes = parseListParam(searchParams.get('articleType')).filter(
      (t) => ARTICLE_TYPES.includes(t as ArticleType),
    ) as ArticleType[];
    const bookTypes = parseListParam(searchParams.get('bookType')).filter((b) =>
      BOOK_TYPES.includes(b as BookType),
    ) as BookType[];

    return {
      ...DEFAULT_SEARCH_FILTERS,
      query: searchParams.get('q') ?? '',
      scope,
      subjects,
      accessModels,
      articleTypes,
      bookTypes,
      yearFrom: parseIntParam(searchParams.get('yearFrom')),
      yearTo: parseIntParam(searchParams.get('yearTo')),
      authorQuery: searchParams.get('author') ?? undefined,
      doiOrIsbnQuery: searchParams.get('doi') ?? undefined,
    };
  }, [searchParams, scope, allSubjects]);

  const activeQueryLabel = filters.query.trim();
  usePageSeo({
    title: activeQueryLabel
      ? `Search: "${activeQueryLabel}"`
      : 'Search & Discovery',
    description:
      'Search Xilvora Ink across demonstration journals, full-text articles, monographs, book chapters, conference proceedings, researcher profiles, and scholarly subjects.',
    canonicalPath: '/search',
    ogType: 'website',
  });

  const search = useCatalogueSearch(filters, sort, page, PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(search.total / PAGE_SIZE));
  const isSearching = search.isPending || search.isUpdating;
  const resultCountLabel = search.error
    ? 'Search unavailable'
    : isSearching
    ? 'Searching…' : `${search.total} ${search.total === 1 ? 'Result' : 'Results'}`;

  const updateUrlFromFilters = (
    next: SearchFilters,
    nextSort: SortOption = sort,
    nextPage = 1,
  ) => {
    const params = new URLSearchParams();
    if (next.query.trim()) params.set('q', next.query.trim());
    if (next.scope && next.scope !== 'all') params.set('scope', next.scope);
    if (next.subjects.length > 0) params.set('subject', next.subjects.join(','));
    if (next.accessModels.length > 0) {
      params.set('access', next.accessModels.join(','));
    }
    if (next.articleTypes.length > 0) {
      params.set('articleType', next.articleTypes.join(','));
    }
    if (next.bookTypes.length > 0) {
      params.set('bookType', next.bookTypes.join(','));
    }
    if (next.yearFrom !== undefined) {
      params.set('yearFrom', String(next.yearFrom));
    }
    if (next.yearTo !== undefined) {
      params.set('yearTo', String(next.yearTo));
    }
    if (next.authorQuery?.trim()) params.set('author', next.authorQuery.trim());
    if (next.doiOrIsbnQuery?.trim()) {
      params.set('doi', next.doiOrIsbnQuery.trim());
    }
    if (nextSort !== 'relevance') params.set('sort', nextSort);
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'scope',
        label: 'Content Type',
        defaultOpen: true,
        options: [
          { value: 'articles', label: 'Articles' },
          { value: 'journals', label: 'Journals' },
          { value: 'books', label: 'Books' },
          { value: 'chapters', label: 'Book Chapters' },
          { value: 'proceedings', label: 'Conference Proceedings' },
          { value: 'authors', label: 'Authors & Editors' },
          { value: 'topics', label: 'Subject Topics' },
        ],
      },
      {
        id: 'access',
        label: 'Access Model',
        defaultOpen: true,
        options: ACCESS_MODELS.map((model) => ({ value: model, label: model })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: false,
        options: allSubjects.map((s) => ({ value: s.slug, label: s.name })),
      },
      {
        id: 'articleType',
        label: 'Article Type',
        defaultOpen: false,
        options: ARTICLE_TYPES.map((t) => ({ value: t, label: t })),
      },
      {
        id: 'bookType',
        label: 'Book Type',
        defaultOpen: false,
        options: BOOK_TYPES.map((b) => ({ value: b, label: b })),
      },
    ],
    [allSubjects],
  );

  const selectedFacets: Record<string, string[]> = {
    scope: filters.scope === 'all' ? [] : [filters.scope],
    access: filters.accessModels,
    subject: filters.subjects,
    articleType: filters.articleTypes,
    bookType: filters.bookTypes,
  };

  const handleToggleOption = (groupId: string, value: string) => {
    if (groupId === 'scope') {
      const nextScope =
        filters.scope === value ? 'all' : (value as SearchScope);
      updateUrlFromFilters({ ...filters, scope: nextScope });
      return;
    }
    if (groupId === 'access') {
      const exists = filters.accessModels.includes(value as AccessModel);
      const next = exists
        ? filters.accessModels.filter((a) => a !== value)
        : [...filters.accessModels, value as AccessModel];
      updateUrlFromFilters({ ...filters, accessModels: next });
      return;
    }
    if (groupId === 'subject') {
      const exists = filters.subjects.includes(value as SubjectSlug);
      const next = exists
        ? filters.subjects.filter((s) => s !== value)
        : [...filters.subjects, value as SubjectSlug];
      updateUrlFromFilters({ ...filters, subjects: next });
      return;
    }
    if (groupId === 'articleType') {
      const exists = filters.articleTypes.includes(value as ArticleType);
      const next = exists
        ? filters.articleTypes.filter((t) => t !== value)
        : [...filters.articleTypes, value as ArticleType];
      updateUrlFromFilters({ ...filters, articleTypes: next });
      return;
    }
    if (groupId === 'bookType') {
      const exists = filters.bookTypes.includes(value as BookType);
      const next = exists
        ? filters.bookTypes.filter((b) => b !== value)
        : [...filters.bookTypes, value as BookType];
      updateUrlFromFilters({ ...filters, bookTypes: next });
    }
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.scope !== 'all' ||
    filters.subjects.length > 0 ||
    filters.accessModels.length > 0 ||
    filters.articleTypes.length > 0 ||
    filters.bookTypes.length > 0 ||
    filters.yearFrom !== undefined ||
    filters.yearTo !== undefined ||
    Boolean(filters.authorQuery) ||
    Boolean(filters.doiOrIsbnQuery);

  return (
    <div>
      <PageHeader
        eyebrow="Catalog Discovery"
        title="Search & Advanced Discovery"
        subtitle={`Query across peer-reviewed demonstration articles, journals, academic books, chapters, conference proceedings, researcher profiles, and all ${allSubjects.length} subjects.`}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Search' },
        ]}
        badge={resultCountLabel}
      >
        <Link
          to="/saved"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-primary hover:bg-lightBlue hover:text-primary"
        >
          <Bookmark className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Saved Reading List</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <GlobalSearch
            initialQuery={filters.query}
            initialScope={filters.scope}
            showAdvancedLink={false}
            onSearchSubmit={(nextQuery, nextScope) =>
              updateUrlFromFilters({ ...filters, query: nextQuery, scope: nextScope })
            }
          />

          <AdvancedSearch
            filters={filters}
            onApply={(nextFilters) => updateUrlFromFilters(nextFilters)}
            onReset={handleClearAll}
            collapsible
            defaultExpanded={Boolean(
              filters.authorQuery ||
                filters.doiOrIsbnQuery ||
                filters.yearFrom ||
                filters.yearTo,
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <FilterSidebar
              groups={filterGroups}
              selected={selectedFacets}
              yearRange={{
                min: 2015,
                max: 2026,
                from: filters.yearFrom,
                to: filters.yearTo,
              }}
              onToggleOption={handleToggleOption}
              onYearChange={(from, to) =>
                updateUrlFromFilters({ ...filters, yearFrom: from, yearTo: to })
              }
              onClearAll={handleClearAll}
              totalCount={search.total}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="flex flex-col gap-3 rounded-card border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-ink">
                {search.error ? (
                  'No results to show'
                ) : isSearching ? (
                  search.isWaitingForConnection ? 'You are offline. Waiting to search' : 'Searching'
                ) : (
                  <>
                    <span className="font-bold text-navy">{search.total}</span> matching{' '}
                    {search.total === 1 ? 'record' : 'records'}
                  </>
                )}
                {activeQueryLabel && (
                  <span>
                    {' '}
                    for <strong className="text-navy">“{activeQueryLabel}”</strong>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-white px-3 text-xs font-semibold text-primary hover:border-primary hover:bg-lightBlue"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </button>
                )}
                <SortDropdown
                  value={sort}
                  onChange={(nextSort) =>
                    updateUrlFromFilters(filters, nextSort, 1)
                  }
                />
              </div>
            </div>

            {search.error ? (
              <EmptyState
                title="Search is not available right now"
                description="The publishing catalogue did not respond. Please try again."
                actionLabel="Try Again"
                onAction={() => void search.refetch()}
              />
            ) : search.isPending ? (
              <LoadingSkeleton variant="list" />
            ) : search.items.length === 0 ? (
              <EmptyState
                title="No matching catalog records found"
                description="Try broadening your keywords, switching publication scope to All Content, or resetting active date and subject filters."
                actionLabel="Reset Search & Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div
                aria-busy={search.isUpdating}
                className={`space-y-4 transition-opacity ${search.isUpdating ? 'opacity-40' : ''}`}
              >
                {search.items.map((item) => (
                  <article
                    key={`${item.entityType}-${item.id}`}
                    className="rounded-card border border-border bg-white p-5 transition-colors hover:border-secondary/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-editorial bg-navy px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                          {getEntityLabel(item.entityType)}
                        </span>
                        <span className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-navy">
                          {item.badgeLabel}
                        </span>
                        {item.accessModel && (
                          <span
                            className={`rounded-editorial border px-2 py-0.5 text-[11px] font-semibold ${
                              item.accessModel === 'Open Access'
                                ? 'border-success/40 bg-success/10 text-success'
                                : 'border-primary/30 bg-lightBlue text-primary'
                            }`}
                          >
                            {item.accessModel}
                          </span>
                        )}
                      </div>
                      {typeof item.year === 'number' && (
                        <span className="text-xs font-medium text-muted">
                          Year: {item.year}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy sm:text-xl">
                      <Link
                        to={item.url}
                        className="hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                    </h2>

                    <p className="mt-1 text-xs font-medium text-muted">
                      {item.subtitle}
                    </p>

                    <p className="mt-2.5 font-editorial text-sm leading-relaxed text-ink line-clamp-3">
                      {item.snippet}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {item.subjectSlugs.slice(0, 3).map((subSlug) => {
                          const subject = allSubjects.find((s) => s.slug === subSlug);
                          return (
                            <Link
                              key={subSlug}
                              to={`/subjects/${subSlug}`}
                              className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                            >
                              {subject?.name ?? subSlug}
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        to={item.url}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        <span>View Record</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <Pagination
              currentPage={Math.min(page, totalPages)}
              totalPages={totalPages}
              totalItems={search.total}
              pageSize={PAGE_SIZE}
              onPageChange={(nextPage) =>
                updateUrlFromFilters(filters, sort, nextPage)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchResultsPage;
