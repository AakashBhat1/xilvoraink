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
import { ProceedingsCard } from '../components/scholarly/ProceedingsCard';

const PAGE_SIZE = 6;
const ACCESS_MODELS: AccessModel[] = ['Open Access', 'Hybrid OA', 'Subscription'];

export function ProceedingsDirectoryPage() {
  const [allProceedings, allSubjects] = useCatalogues('proceedings', 'subjects');
  const [query, setQuery] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedAccess, setSelectedAccess] = useState<AccessModel[]>([]);
  const [sort, setSort] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);

  usePageSeo({
    title: 'Conference Proceedings Directory',
    description:
      'Browse peer-reviewed conference proceedings volumes across AI auditing, distributed systems, robotics, electrocatalysis, clinical informatics, and computational science.',
    canonicalPath: '/proceedings',
    ogType: 'website',
  });

  const uniqueYears = useMemo(
    () =>
      Array.from(new Set(allProceedings.map((p) => String(p.year)))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [allProceedings],
  );

  const uniqueLocations = useMemo(
    () =>
      Array.from(new Set(allProceedings.map((p) => p.location))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [allProceedings],
  );

  const filteredProceedings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allProceedings.filter((proc) => {
      if (
        selectedSubjects.length > 0 &&
        !proc.subjectSlugs.some((s) => selectedSubjects.includes(s))
      ) {
        return false;
      }
      if (
        selectedYears.length > 0 &&
        !selectedYears.includes(String(proc.year))
      ) {
        return false;
      }
      if (
        selectedLocations.length > 0 &&
        !selectedLocations.includes(proc.location)
      ) {
        return false;
      }
      if (
        selectedAccess.length > 0 &&
        !selectedAccess.includes(proc.accessModel)
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          proc.title,
          proc.acronym,
          proc.conferenceName,
          proc.location,
          proc.overview,
          proc.sampleIsbn,
          proc.sampleDoi,
          ...proc.editors.map((e) => e.name),
          ...proc.papers.map((p) => `${p.title} ${p.track}`),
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
        return copy.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
    }
  }, [query, allProceedings, sort, selectedSubjects, selectedYears, selectedLocations, selectedAccess]);

  const paginated = useMemo(
    () => paginate(filteredProceedings, page, PAGE_SIZE),
    [filteredProceedings, page],
  );

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'year',
        label: 'Conference Year',
        defaultOpen: true,
        options: uniqueYears.map((yr) => ({
          value: yr,
          label: yr,
          count: allProceedings.filter((p) => String(p.year) === yr).length,
        })),
      },
      {
        id: 'accessModel',
        label: 'Access Model',
        defaultOpen: true,
        options: ACCESS_MODELS.map((model) => ({
          value: model,
          label: model,
          count: allProceedings.filter((p) => p.accessModel === model).length,
        })),
      },
      {
        id: 'location',
        label: 'Location',
        defaultOpen: true,
        options: uniqueLocations.map((loc) => ({
          value: loc,
          label: loc,
          count: allProceedings.filter((p) => p.location === loc).length,
        })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: false,
        options: allSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
          count: allProceedings.filter((p) => p.subjectSlugs.includes(s.slug)).length,
        })),
      },
    ],
    [uniqueYears, uniqueLocations, allSubjects, allProceedings],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    setPage(1);
    if (groupId === 'year') {
      setSelectedYears((prev) =>
        prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value],
      );
    } else if (groupId === 'accessModel') {
      const m = value as AccessModel;
      setSelectedAccess((prev) =>
        prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
      );
    } else if (groupId === 'location') {
      setSelectedLocations((prev) =>
        prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value],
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
    setSelectedYears([]);
    setSelectedLocations([]);
    setSelectedAccess([]);
    setPage(1);
  };

  const hasFilters =
    query.trim() !== '' ||
    selectedSubjects.length > 0 ||
    selectedYears.length > 0 ||
    selectedLocations.length > 0 ||
    selectedAccess.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Conferences & Symposia"
        title="Conference Proceedings"
        subtitle="Explore peer-reviewed proceedings volumes, artifact-evaluated conference papers, track listings, and citation exports."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Conference Proceedings' },
        ]}
        badge={`${allProceedings.length} Demonstration Volumes`}
      />

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-card border border-border bg-white p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <label htmlFor="proceedings-search-input" className="visually-hidden">
              Search conference proceedings by title, acronym, location, or paper
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="proceedings-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by conference title, acronym, city, editor, paper title, or sample ISBN..."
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
                year: selectedYears,
                accessModel: selectedAccess,
                location: selectedLocations,
                subject: selectedSubjects,
              }}
              onToggleOption={handleToggleOption}
              onClearAll={handleClearAll}
              totalCount={filteredProceedings.length}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
              <p className="text-sm text-ink">
                Showing <strong className="text-navy">{filteredProceedings.length}</strong>{' '}
                {filteredProceedings.length === 1 ? 'volume' : 'volumes'}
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
                title="No conference proceedings match your filters"
                description="Try resetting active year, location, access model, or subject filters."
                actionLabel="Reset Proceedings Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {paginated.items.map((proc) => (
                  <ProceedingsCard key={proc.id} proceedings={proc} />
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

export default ProceedingsDirectoryPage;
