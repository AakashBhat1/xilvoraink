import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileUp,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type {
  AccessModel,
  Journal,
  SubjectSlug,
} from '../types/publishing';
import type { SortOption } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { filterJournals, paginate } from '../utils/searchEngine';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { Pagination } from '../components/common/Pagination';
import { JournalCard } from '../components/scholarly/JournalCard';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { SortDropdown } from '../components/search/SortDropdown';

const LETTERS = [
  'ALL',
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
] as const;

export function JournalsDirectoryPage() {
  const [allJournals, allSubjects] = useCatalogues('journals', 'subjects');
  usePageSeo({
    title: 'Journals Directory & Search | Xilvora Ink',
    description:
      'Search and filter peer-reviewed demonstration journals by discipline, access model, frequency, publication type, or A–Z title.',
    canonicalPath: '/journals',
  });

  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('ALL');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);
  const [selectedPubTypes, setSelectedPubTypes] = useState<
    Journal['publicationType'][]
  >([]);
  const [selectedAccess, setSelectedAccess] = useState<AccessModel[]>([]);
  const [selectedFreq, setSelectedFreq] = useState<Journal['frequency'][]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sort, setSort] = useState<SortOption>('title-asc');
  const [page, setPage] = useState(1);

  const filteredJournals = useMemo(
    () =>
      filterJournals(
        allJournals,
        {
          query,
          letter,
          subjects: selectedSubjects,
          publicationTypes: selectedPubTypes,
          accessModels: selectedAccess,
          frequencies: selectedFreq,
        },
        sort,
      ),
    [allJournals, query, letter, selectedSubjects, selectedPubTypes, selectedAccess, selectedFreq, sort],
  );

  const paged = useMemo(
    () => paginate(filteredJournals, page, 8),
    [filteredJournals, page],
  );

  const filterGroups = useMemo(
    () => [
      {
        id: 'subjects',
        label: 'Subject Area',
        defaultOpen: true,
        options: allSubjects.slice(0, 12).map((s) => ({
          value: s.slug,
          label: s.name,
          count: allJournals.filter((j) => j.subjectSlugs.includes(s.slug)).length,
        })),
      },
      {
        id: 'access',
        label: 'Access Model',
        defaultOpen: true,
        options: (
          ['Open Access', 'Hybrid OA', 'Subscription'] as AccessModel[]
        ).map((model) => ({
          value: model,
          label: model,
          count: allJournals.filter((j) => j.accessModel === model).length,
        })),
      },
      {
        id: 'pubType',
        label: 'Publication Type',
        defaultOpen: false,
        options: (
          [
            'Research Journal',
            'Review Journal',
            'Letters & Rapid Communications',
          ] as Journal['publicationType'][]
        ).map((pt) => ({
          value: pt,
          label: pt,
          count: allJournals.filter((j) => j.publicationType === pt).length,
        })),
      },
      {
        id: 'frequency',
        label: 'Frequency',
        defaultOpen: false,
        options: (
          ['Monthly', 'Bimonthly', 'Quarterly', 'Continuous'] as Journal['frequency'][]
        ).map((freq) => ({
          value: freq,
          label: freq,
          count: allJournals.filter((j) => j.frequency === freq).length,
        })),
      },
    ],
    [allJournals, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    const toggle = <T extends string>(list: T[], val: T) =>
      list.includes(val) ? list.filter((i) => i !== val) : [...list, val];

    setPage(1);
    if (groupId === 'subjects') {
      setSelectedSubjects((p) => toggle(p, value as SubjectSlug));
    } else if (groupId === 'access') {
      setSelectedAccess((p) => toggle(p, value as AccessModel));
    } else if (groupId === 'pubType') {
      setSelectedPubTypes((p) => toggle(p, value as Journal['publicationType']));
    } else if (groupId === 'frequency') {
      setSelectedFreq((p) => toggle(p, value as Journal['frequency']));
    }
  };

  const clearAll = () => {
    setQuery('');
    setLetter('ALL');
    setSelectedSubjects([]);
    setSelectedPubTypes([]);
    setSelectedAccess([]);
    setSelectedFreq([]);
    setPage(1);
  };

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (letter !== 'ALL') {
    activeChips.push({
      key: `letter-${letter}`,
      label: `Starts with: ${letter}`,
      onRemove: () => {
        setLetter('ALL');
        setPage(1);
      },
    });
  }
  for (const s of selectedSubjects) {
    activeChips.push({
      key: `sub-${s}`,
      label: allSubjects.find((x) => x.slug === s)?.name ?? s,
      onRemove: () => handleToggleOption('subjects', s),
    });
  }
  for (const acc of selectedAccess) {
    activeChips.push({
      key: `acc-${acc}`,
      label: acc,
      onRemove: () => handleToggleOption('access', acc),
    });
  }
  for (const pt of selectedPubTypes) {
    activeChips.push({
      key: `pt-${pt}`,
      label: pt,
      onRemove: () => handleToggleOption('pubType', pt),
    });
  }
  for (const freq of selectedFreq) {
    activeChips.push({
      key: `freq-${freq}`,
      label: freq,
      onRemove: () => handleToggleOption('frequency', freq),
    });
  }

  return (
    <PageTransition>
      {/* Hero & Journal Search Header */}
      <section className="border-b border-border bg-surface py-10 md:py-12">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[{ label: 'Home', to: '/' }, { label: 'Journals Directory' }]}
          />

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-page px-3.5 py-1 text-xs font-medium text-ink">
                  <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
                  <span>Peer-Reviewed Periodicals</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                  {allJournals.length} Demonstration Journals
                </span>
              </div>

              <h1 className="font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
                Journals Directory &amp; Search
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-muted sm:text-lg">
                Search all periodicals by title, ISO abbreviation, sample ISSN, subject area, open-access license, or alphabetical index. Click any journal to open its full showcase.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/call-for-papers"
                className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                Open Calls for Papers
              </Link>
              <Link
                to="/submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Submit Manuscript</span>
              </Link>
            </div>
          </div>

          {/* Search Bar & A–Z Alphabetical Filter Strip */}
          <div className="mt-8 space-y-4 rounded-card border border-border bg-page p-4 shadow-ambient sm:p-5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search journals by title, abbreviation, scope keyword, or sample ISSN..."
                aria-label="Search journals"
                className="min-h-[48px] w-full rounded-full border border-border bg-page pl-12 pr-5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            <div
              role="navigation"
              aria-label="Alphabetical journal index"
              className="flex flex-wrap items-center gap-1"
            >
              {LETTERS.map((item) => {
                const active = letter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setLetter(item);
                      setPage(1);
                    }}
                    className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-full px-2.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-lime text-ink'
                        : 'bg-surface text-charcoal hover:bg-surface-container'
                    }`}
                  >
                    {item === 'ALL' ? 'All' : item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Filter Sidebar & Journal Search List */}
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[280px_1fr]">
          <FilterSidebar
            groups={filterGroups}
            selected={{
              subjects: selectedSubjects,
              access: selectedAccess,
              pubType: selectedPubTypes,
              frequency: selectedFreq,
            }}
            onToggleOption={handleToggleOption}
            onClearAll={clearAll}
            totalCount={filteredJournals.length}
          />

          <div className="min-w-0 space-y-5">
            {/* Toolbar: Count, Chips, View Toggle & Sort */}
            <div className="flex flex-col justify-between gap-4 rounded-card border border-border bg-surface px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm text-ink">
                <SlidersHorizontal className="h-4 w-4 text-muted" aria-hidden="true" />
                <span>
                  Showing <strong>{filteredJournals.length}</strong> of{' '}
                  <strong>{allJournals.length}</strong> journals
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Results view mode"
                  className="inline-flex items-center rounded-full border border-border bg-page p-1"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === 'list'}
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      viewMode === 'list'
                        ? 'bg-lime text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'grid'}
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-lime text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Grid</span>
                  </button>
                </div>

                <SortDropdown
                  value={sort}
                  onChange={(next) => {
                    setSort(next);
                    setPage(1);
                  }}
                  options={[
                    { value: 'title-asc', label: 'Title A–Z' },
                    { value: 'title-desc', label: 'Title Z–A' },
                    { value: 'relevance', label: 'Featured First' },
                    { value: 'newest', label: 'Newest Founded' },
                  ]}
                />
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full bg-surface-soft px-3 py-1 text-xs font-medium text-ink hover:bg-lime"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset all</span>
                </button>
              </div>
            )}

            {/* Journal Cards Results */}
            {paged.items.length === 0 ? (
              <EmptyState
                title="No matching journals found"
                description="Clear the alphabetical index, search query, or discipline filters to view all demonstration periodicals."
                actionLabel="Reset Journal Filters"
                onAction={clearAll}
              />
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 gap-6 md:grid-cols-2'
                    : 'grid grid-cols-1 gap-5'
                }
              >
                {paged.items.map((journal) => (
                  <JournalCard
                    key={journal.id}
                    journal={journal}
                    layout={viewMode === 'grid' ? 'grid' : 'row'}
                  />
                ))}
              </div>
            )}

            {paged.totalPages > 1 && (
              <Pagination
                className="pt-4"
                currentPage={paged.currentPage}
                totalPages={paged.totalPages}
                totalItems={paged.totalItems}
                pageSize={paged.pageSize}
                onPageChange={setPage}
              />
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default JournalsDirectoryPage;
