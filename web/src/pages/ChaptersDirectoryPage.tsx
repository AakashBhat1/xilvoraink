import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type { AccessModel, SubjectSlug } from '../types/publishing';
import type { FilterGroup, SortOption } from '../types/search';
import { paginate } from '../utils/searchEngine';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { SortDropdown } from '../components/search/SortDropdown';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { ChapterCard } from '../components/scholarly/ChapterCard';

const PAGE_SIZE = 8;
const ACCESS_MODELS: AccessModel[] = ['Open Access', 'Hybrid OA', 'Subscription'];

export function ChaptersDirectoryPage() {
  const [allChapters, allSubjects] = useCatalogues('chapters', 'subjects');
  const [query, setQuery] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);
  const [selectedAccess, setSelectedAccess] = useState<AccessModel[]>([]);
  const [yearFrom, setYearFrom] = useState<number | undefined>(undefined);
  const [yearTo, setYearTo] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);

  usePageSeo({
    title: 'Book Chapters Directory',
    description:
      'Search and filter peer-reviewed book chapters across Xilvora Ink monographs, handbooks, textbooks, and reference works.',
    canonicalPath: '/chapters',
    ogType: 'website',
  });

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allChapters.filter((chapter) => {
      if (
        selectedSubjects.length > 0 &&
        !chapter.subjectSlugs.some((s) => selectedSubjects.includes(s))
      ) {
        return false;
      }
      if (
        selectedAccess.length > 0 &&
        !selectedAccess.includes(chapter.accessModel)
      ) {
        return false;
      }
      if (yearFrom !== undefined && chapter.year < yearFrom) {
        return false;
      }
      if (yearTo !== undefined && chapter.year > yearTo) {
        return false;
      }
      if (q) {
        const haystack = [
          chapter.title,
          chapter.bookTitle,
          chapter.abstract,
          chapter.sampleDoi,
          ...chapter.keywords,
          ...chapter.authors.map((a) => `${a.name} ${a.affiliation}`),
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
        return copy.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
      case 'title-asc':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case 'newest':
      case 'relevance':
      default:
        return copy.sort((a, b) => b.year - a.year || a.chapterNumber - b.chapterNumber);
    }
  }, [query, allChapters, sort, selectedSubjects, selectedAccess, yearFrom, yearTo]);

  const paginated = useMemo(
    () => paginate(filteredChapters, page, PAGE_SIZE),
    [filteredChapters, page],
  );

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'accessModel',
        label: 'Access Model',
        defaultOpen: true,
        options: ACCESS_MODELS.map((model) => ({
          value: model,
          label: model,
          count: allChapters.filter((c) => c.accessModel === model).length,
        })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: true,
        options: allSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
          count: allChapters.filter((c) => c.subjectSlugs.includes(s.slug)).length,
        })),
      },
    ],
    [allChapters, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    setPage(1);
    if (groupId === 'accessModel') {
      const m = value as AccessModel;
      setSelectedAccess((prev) =>
        prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
      );
    } else if (groupId === 'subject') {
      const s = value as SubjectSlug;
      setSelectedSubjects((prev) =>
        prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
      );
    }
  };

  const handleClearAll = () => {
    setQuery('');
    setSelectedSubjects([]);
    setSelectedAccess([]);
    setYearFrom(undefined);
    setYearTo(undefined);
    setPage(1);
  };

  const hasFilters =
    query.trim() !== '' ||
    selectedSubjects.length > 0 ||
    selectedAccess.length > 0 ||
    yearFrom !== undefined ||
    yearTo !== undefined;

  return (
    <div>
      <PageHeader
        eyebrow="Individual Chapters"
        title="Book Chapters Directory"
        subtitle="Discover individual chapters from peer-reviewed monographs, textbooks, and handbooks with sample DOIs and direct links to parent volumes."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Books', to: '/books' },
          { label: 'Chapters' },
        ]}
        badge={`${allChapters.length} Demonstration Chapters`}
      />

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-card border border-border bg-white p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <label htmlFor="chapters-search-input" className="visually-hidden">
              Search book chapters by title, book, author, or sample DOI
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="chapters-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search chapters by title, parent book, author, keyword, or sample DOI..."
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <FilterSidebar
              groups={filterGroups}
              selected={{
                accessModel: selectedAccess,
                subject: selectedSubjects,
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
              totalCount={filteredChapters.length}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
              <p className="text-sm text-ink">
                Showing <strong className="text-navy">{filteredChapters.length}</strong>{' '}
                {filteredChapters.length === 1 ? 'chapter' : 'chapters'}
              </p>

              <SortDropdown
                value={sort}
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'oldest', label: 'Oldest First' },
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
                title="No book chapters match your criteria"
                description="Try resetting active subject, access model, or publication year filters."
                actionLabel="Reset Chapter Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div className="space-y-4">
                {paginated.items.map((chapter) => (
                  <ChapterCard key={chapter.id} chapter={chapter} />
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

export default ChaptersDirectoryPage;
