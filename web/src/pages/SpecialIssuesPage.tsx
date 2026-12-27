import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type { SpecialIssueStatus, SubjectSlug } from '../types/publishing';
import type { FilterGroup } from '../types/search';
import { paginate } from '../utils/searchEngine';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { SpecialIssueCard } from '../components/scholarly/SpecialIssueCard';

const PAGE_SIZE = 6;
const ALL_STATUSES: SpecialIssueStatus[] = ['Active', 'Upcoming', 'Closed'];

export function SpecialIssuesPage() {
  const [allSpecialIssues, allSubjects] = useCatalogues('special-issues', 'subjects');
  const [query, setQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<
    SpecialIssueStatus[]
  >([]);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);
  const [page, setPage] = useState(1);

  usePageSeo({
    title: 'Special Issues & Thematic Collections',
    description:
      'Explore Active, Upcoming, and Closed Special Issues curated by guest editors across Xilvora Ink peer-reviewed demonstration journals.',
    canonicalPath: '/special-issues',
    ogType: 'website',
  });

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSpecialIssues.filter((issue) => {
      if (
        selectedStatuses.length > 0 &&
        !selectedStatuses.includes(issue.status)
      ) {
        return false;
      }
      if (
        selectedSubjects.length > 0 &&
        !issue.subjectSlugs.some((s) => selectedSubjects.includes(s))
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          issue.title,
          issue.journalTitle,
          issue.summary,
          ...issue.topics,
          ...issue.guestEditors.map((g) => `${g.name} ${g.affiliation}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allSpecialIssues, query, selectedStatuses, selectedSubjects]);

  const paginated = useMemo(
    () => paginate(filteredIssues, page, PAGE_SIZE),
    [filteredIssues, page],
  );

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'status',
        label: 'Collection Status',
        defaultOpen: true,
        options: ALL_STATUSES.map((status) => ({
          value: status,
          label: status,
          count: allSpecialIssues.filter((si) => si.status === status).length,
        })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: true,
        options: allSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
          count: allSpecialIssues.filter((si) => si.subjectSlugs.includes(s.slug))
            .length,
        })),
      },
    ],
    [allSpecialIssues, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    setPage(1);
    if (groupId === 'status') {
      const st = value as SpecialIssueStatus;
      setSelectedStatuses((prev) =>
        prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st],
      );
    } else if (groupId === 'subject') {
      const sub = value as SubjectSlug;
      setSelectedSubjects((prev) =>
        prev.includes(sub) ? prev.filter((x) => x !== sub) : [...prev, sub],
      );
    }
  };

  const handleClearAll = () => {
    setQuery('');
    setSelectedStatuses([]);
    setSelectedSubjects([]);
    setPage(1);
  };

  const hasFilters =
    query.trim() !== '' ||
    selectedStatuses.length > 0 ||
    selectedSubjects.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Guest-Edited Collections"
        title="Special Issues"
        subtitle="Browse Active, Upcoming, and Closed thematic journal collections with guest editorial leadership and submission deadlines."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Special Issues' },
        ]}
        badge={`${allSpecialIssues.length} Special Issues`}
      />

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-3 rounded-card border border-border bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="special-issues-search" className="visually-hidden">
                Search special issues by title, journal, guest editor, or topic
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="special-issues-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search special issues by title, host journal, guest editor, or topic..."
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

          <div
            role="group"
            aria-label="Filter by special issue status"
            className="flex flex-wrap gap-2"
          >
            {ALL_STATUSES.map((st) => {
              const active = selectedStatuses.includes(st);
              return (
                <button
                  key={st}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleOption('status', st)}
                  className={`min-h-[38px] rounded-editorial border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-surface text-navy hover:border-primary hover:text-primary'
                  }`}
                >
                  {st}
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
                status: selectedStatuses,
                subject: selectedSubjects,
              }}
              onToggleOption={handleToggleOption}
              onClearAll={handleClearAll}
              totalCount={filteredIssues.length}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="rounded-card border border-border bg-surface px-4 py-3 text-sm text-ink">
              Showing <strong className="text-navy">{filteredIssues.length}</strong>{' '}
              {filteredIssues.length === 1 ? 'special issue' : 'special issues'}
            </div>

            {paginated.items.length === 0 ? (
              <EmptyState
                title="No special issues match your criteria"
                description="Try clearing status or subject filters to inspect all thematic collections."
                actionLabel="Reset Special Issue Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {paginated.items.map((issue) => (
                  <SpecialIssueCard key={issue.id} specialIssue={issue} />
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

export default SpecialIssuesPage;
