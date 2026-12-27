import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type {
  AccessModel,
  ArticleType,
  SubjectSlug,
} from '../types/publishing';
import type { FilterGroup, SortOption } from '../types/search';
import { paginate } from '../utils/searchEngine';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { SortDropdown } from '../components/search/SortDropdown';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { ArticleCard } from '../components/scholarly/ArticleCard';

const PAGE_SIZE = 7;

const ALL_ARTICLE_TYPES: ArticleType[] = [
  'Original Research',
  'Review Article',
  'Systematic Review',
  'Short Communication',
  'Case Study',
  'Editorial',
  'Perspective',
];

const ACCESS_MODELS: AccessModel[] = ['Open Access', 'Hybrid OA', 'Subscription'];

export function ArticlesDiscoveryPage() {
  const [allArticles, allJournals, allSubjects] = useCatalogues('articles', 'journals', 'subjects');
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialSubject = searchParams.get('subject');
  const initialType = searchParams.get('type');
  const initialJournal = searchParams.get('journal');
  const initialAccess = searchParams.get('access');

  const [query, setQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<ArticleType[]>(() =>
    initialType && ALL_ARTICLE_TYPES.includes(initialType as ArticleType)
      ? [initialType as ArticleType]
      : [],
  );
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>(() =>
    initialSubject && allSubjects.some((s) => s.slug === initialSubject)
      ? [initialSubject as SubjectSlug]
      : [],
  );
  const [selectedJournals, setSelectedJournals] = useState<string[]>(() =>
    initialJournal && allJournals.some((j) => j.slug === initialJournal)
      ? [initialJournal]
      : [],
  );
  const [selectedAccess, setSelectedAccess] = useState<AccessModel[]>(() =>
    initialAccess && ACCESS_MODELS.includes(initialAccess as AccessModel)
      ? [initialAccess as AccessModel]
      : [],
  );
  const [yearFrom, setYearFrom] = useState<number | undefined>(undefined);
  const [yearTo, setYearTo] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);

  usePageSeo({
    title: 'Articles Discovery',
    description:
      'Discover peer-reviewed demonstration articles across all 7 article types, all scholarly subjects, access models, and Xilvora Ink journals.',
    canonicalPath: '/articles',
    ogType: 'website',
  });

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allArticles.filter((article) => {
      if (
        selectedTypes.length > 0 &&
        !selectedTypes.includes(article.articleType)
      ) {
        return false;
      }
      if (
        selectedSubjects.length > 0 &&
        !article.subjectSlugs.some((s) => selectedSubjects.includes(s))
      ) {
        return false;
      }
      if (
        selectedJournals.length > 0 &&
        !selectedJournals.includes(article.journalSlug)
      ) {
        return false;
      }
      if (
        selectedAccess.length > 0 &&
        !selectedAccess.includes(article.accessModel)
      ) {
        return false;
      }
      if (yearFrom !== undefined && article.year < yearFrom) {
        return false;
      }
      if (yearTo !== undefined && article.year > yearTo) {
        return false;
      }
      if (q) {
        const haystack = [
          article.title,
          article.abstract,
          article.journalTitle,
          article.sampleDoi,
          ...article.keywords,
          ...article.authors.map((a) => `${a.name} ${a.affiliation}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const copy = [...list];
    switch (sort) {
      case 'oldest':
        return copy.sort((a, b) => a.publishedDate.localeCompare(b.publishedDate));
      case 'title-asc':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case 'most-cited':
        return copy.sort((a, b) => b.metrics.citations - a.metrics.citations);
      case 'newest':
      case 'relevance':
      default:
        return copy.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
    }
  }, [query, allArticles, sort, selectedTypes, selectedSubjects, selectedJournals, selectedAccess, yearFrom, yearTo]);

  const paginated = useMemo(
    () => paginate(filteredArticles, page, PAGE_SIZE),
    [filteredArticles, page],
  );

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'articleType',
        label: 'Article Type (All 7)',
        defaultOpen: true,
        options: ALL_ARTICLE_TYPES.map((type) => ({
          value: type,
          label: type,
          count: allArticles.filter((a) => a.articleType === type).length,
        })),
      },
      {
        id: 'accessModel',
        label: 'Access Model',
        defaultOpen: true,
        options: ACCESS_MODELS.map((model) => ({
          value: model,
          label: model,
          count: allArticles.filter((a) => a.accessModel === model).length,
        })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: false,
        options: allSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
          count: allArticles.filter((a) => a.subjectSlugs.includes(s.slug)).length,
        })),
      },
      {
        id: 'journal',
        label: 'Journal',
        defaultOpen: false,
        options: allJournals.map((j) => ({
          value: j.slug,
          label: j.abbreviation,
          count: allArticles.filter((a) => a.journalSlug === j.slug).length,
        })),
      },
    ],
    [allArticles, allJournals, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    setPage(1);
    if (groupId === 'articleType') {
      const t = value as ArticleType;
      setSelectedTypes((prev) =>
        prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
      );
    } else if (groupId === 'accessModel') {
      const m = value as AccessModel;
      setSelectedAccess((prev) =>
        prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
      );
    } else if (groupId === 'subject') {
      const s = value as SubjectSlug;
      setSelectedSubjects((prev) =>
        prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
      );
    } else if (groupId === 'journal') {
      setSelectedJournals((prev) =>
        prev.includes(value)
          ? prev.filter((x) => x !== value)
          : [...prev, value],
      );
    }
  };

  const handleClearAll = () => {
    setQuery('');
    setSelectedTypes([]);
    setSelectedSubjects([]);
    setSelectedJournals([]);
    setSelectedAccess([]);
    setYearFrom(undefined);
    setYearTo(undefined);
    setPage(1);
    setSearchParams(new URLSearchParams());
  };

  const hasFilters =
    query.trim() !== '' ||
    selectedTypes.length > 0 ||
    selectedSubjects.length > 0 ||
    selectedJournals.length > 0 ||
    selectedAccess.length > 0 ||
    yearFrom !== undefined ||
    yearTo !== undefined;

  return (
    <div>
      <PageHeader
        eyebrow="Peer-Reviewed Scholarship"
        title="Articles Discovery"
        subtitle="Filter across Original Research, Review Articles, Systematic Reviews, Short Communications, Case Studies, Editorials, and Perspectives."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Articles' },
        ]}
        badge={`${allArticles.length} Demonstration Articles`}
      />

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Search & Quick Type Pills */}
        <div className="space-y-3 rounded-card border border-border bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="articles-search-input" className="visually-hidden">
                Search articles by title, keyword, author, or sample DOI
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="articles-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search articles by title, abstract, author, keyword, or sample DOI..."
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white pl-9 pr-3 text-base text-ink placeholder:text-muted focus:border-primary"
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-editorial border border-border bg-surface px-4 text-xs font-semibold text-primary hover:border-primary hover:bg-lightBlue"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick article type filter">
            {ALL_ARTICLE_TYPES.map((type) => {
              const active = selectedTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleOption('articleType', type)}
                  className={`min-h-[38px] rounded-editorial border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-surface text-navy hover:border-primary hover:text-primary'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <FilterSidebar
              groups={filterGroups}
              selected={{
                articleType: selectedTypes,
                accessModel: selectedAccess,
                subject: selectedSubjects,
                journal: selectedJournals,
              }}
              yearRange={{
                min: 2022,
                max: 2026,
                from: yearFrom,
                to: yearTo,
              }}
              onToggleOption={handleToggleOption}
              onYearChange={(from, to) => {
                setYearFrom(from);
                setYearTo(to);
                setPage(1);
              }}
              onClearAll={handleClearAll}
              totalCount={filteredArticles.length}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
              <p className="text-sm text-ink">
                Showing <strong className="text-navy">{filteredArticles.length}</strong>{' '}
                {filteredArticles.length === 1 ? 'article' : 'articles'}
              </p>

              <SortDropdown
                value={sort}
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'oldest', label: 'Oldest First' },
                  { value: 'most-cited', label: 'Most Cited (Demo)' },
                  { value: 'title-asc', label: 'Title A–Z' },
                  { value: 'title-desc', label: 'Title Z–A' },
                ]}
                onChange={(nextSort) => {
                  setSort(nextSort);
                  setPage(1);
                }}
              />
            </div>

            {paginated.items.length === 0 ? (
              <EmptyState
                title="No articles match your active filters"
                description="Try clearing one or more article type, subject, journal, or year filters to view matching demonstration articles."
                actionLabel="Reset All Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div className="space-y-4">
                {paginated.items.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}

            <Pagination
              currentPage={paginated.currentPage}
              totalPages={paginated.totalPages}
              totalItems={paginated.totalItems}
              pageSize={paginated.pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArticlesDiscoveryPage;
