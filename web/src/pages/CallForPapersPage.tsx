import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileUp,
  RotateCcw,
  Search,
} from 'lucide-react';
import { findBySlug, useCatalogues } from '../api/catalogue';
import type { CallForPapers, SubjectSlug } from '../types/publishing';
import type { FilterGroup } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { formatDeadline } from '../utils/dates';
import { PageHeader } from '../components/common/PageHeader';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { EmptyState } from '../components/common/EmptyState';

const URGENCIES: CallForPapers['urgency'][] = [
  'Closing Soon',
  'Open',
  'Upcoming',
  'Closed',
];

function getUrgencyClasses(urgency: CallForPapers['urgency']): string {
  switch (urgency) {
    case 'Closing Soon':
      return 'border-warning/50 bg-warning/15 text-navy';
    case 'Open':
      return 'border-success/40 bg-success/10 text-success';
    case 'Upcoming':
      return 'border-primary/35 bg-lightBlue text-primary';
    case 'Closed':
      return 'border-border bg-surface text-muted';
  }
}

export function CallForPapersPage() {
  const [allCalls, allSubjects] = useCatalogues('calls-for-papers', 'subjects');
  const [query, setQuery] = useState('');
  const [selectedUrgencies, setSelectedUrgencies] = useState<
    CallForPapers['urgency'][]
  >([]);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);

  usePageSeo({
    title: 'Calls for Papers',
    description:
      'Browse active and upcoming Calls for Papers across Xilvora Ink peer-reviewed demonstration journals and Special Issues, with deadlines and direct submission links.',
    canonicalPath: '/call-for-papers',
    ogType: 'website',
  });

  const filteredCalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCalls.filter((cfp) => {
      if (
        selectedUrgencies.length > 0 &&
        !selectedUrgencies.includes(cfp.urgency)
      ) {
        return false;
      }
      if (
        selectedSubjects.length > 0 &&
        !cfp.subjectSlugs.some((s) => selectedSubjects.includes(s))
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          cfp.title,
          cfp.journalTitle,
          cfp.summary,
          ...cfp.topics,
          ...cfp.submissionInstructions,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [query, allCalls, selectedUrgencies, selectedSubjects]);

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'urgency',
        label: 'Deadline Window',
        defaultOpen: true,
        options: URGENCIES.map((urg) => ({
          value: urg,
          label: urg,
          count: allCalls.filter((c) => c.urgency === urg).length,
        })),
      },
      {
        id: 'subject',
        label: 'Subject Area',
        defaultOpen: true,
        options: allSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
          count: allCalls.filter((c) => c.subjectSlugs.includes(s.slug))
            .length,
        })),
      },
    ],
    [allCalls, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    if (groupId === 'urgency') {
      const urg = value as CallForPapers['urgency'];
      setSelectedUrgencies((prev) =>
        prev.includes(urg) ? prev.filter((x) => x !== urg) : [...prev, urg],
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
    setSelectedUrgencies([]);
    setSelectedSubjects([]);
  };

  const hasFilters =
    query.trim() !== '' ||
    selectedUrgencies.length > 0 ||
    selectedSubjects.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Author Submissions"
        title="Open Calls for Papers"
        subtitle="Explore active journal tracks and guest-edited Special Issue submission windows with topic priorities and direct submission links."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Calls for Papers' },
        ]}
        badge={`${allCalls.filter((call) => call.urgency !== 'Closed').length} Active & Upcoming Calls`}
      >
        <Link
          to="/submit"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          <FileUp className="h-4 w-4" aria-hidden="true" />
          <span>Submit Manuscript (Demo)</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-3 rounded-card border border-border bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="cfp-search-input" className="visually-hidden">
                Search Calls for Papers by title, journal, or topic
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="cfp-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Calls for Papers by topic, journal, or keyword..."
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
            aria-label="Filter by deadline urgency"
            className="flex flex-wrap gap-2"
          >
            {URGENCIES.map((urg) => {
              const active = selectedUrgencies.includes(urg);
              return (
                <button
                  key={urg}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleOption('urgency', urg)}
                  className={`min-h-[38px] rounded-editorial border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-surface text-navy hover:border-primary hover:text-primary'
                  }`}
                >
                  {urg}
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
                urgency: selectedUrgencies,
                subject: selectedSubjects,
              }}
              onToggleOption={handleToggleOption}
              onClearAll={handleClearAll}
              totalCount={filteredCalls.length}
            />
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="rounded-card border border-border bg-surface px-4 py-3 text-sm text-ink">
              Showing <strong className="text-navy">{filteredCalls.length}</strong>{' '}
              {filteredCalls.length === 1 ? 'call for papers' : 'calls for papers'}
            </div>

            {filteredCalls.length === 0 ? (
              <EmptyState
                title="No Calls for Papers match your filters"
                description="Try clearing urgency or subject filters to inspect all open and upcoming submission calls."
                actionLabel="Reset Call Filters"
                onAction={handleClearAll}
              />
            ) : (
              <div className="space-y-4">
                {filteredCalls.map((cfp) => (
                  <article
                    key={cfp.id}
                    className="rounded-card border border-border bg-white p-5 sm:p-6 transition-colors hover:border-secondary/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-editorial border px-2.5 py-0.5 text-xs font-semibold ${getUrgencyClasses(
                            cfp.urgency,
                          )}`}
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cfp.urgency}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                          <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>Deadline: {formatDeadline(cfp.deadline)}</span>
                        </span>
                      </div>
                    </div>

                    <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-navy">
                      {cfp.specialIssueSlug ? (
                        <Link
                          to={`/special-issues/${cfp.specialIssueSlug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {cfp.title}
                        </Link>
                      ) : (
                        <Link
                          to={`/journals/${cfp.journalSlug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {cfp.title}
                        </Link>
                      )}
                    </h2>

                    <p className="mt-1 text-xs text-muted">
                      Host Journal:{' '}
                      <Link
                        to={`/journals/${cfp.journalSlug}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        {cfp.journalTitle}
                      </Link>
                    </p>

                    <p className="mt-3 font-editorial text-sm leading-relaxed text-ink sm:text-base">
                      {cfp.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cfp.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-editorial border border-border bg-surface px-2.5 py-0.5 text-xs text-ink"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    {cfp.submissionInstructions.length > 0 && (
                      <div className="mt-4 rounded-editorial border border-border bg-surface/60 p-3.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-navy">
                          Submission Instructions
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-xs text-ink">
                          {cfp.submissionInstructions.map((inst) => (
                            <li key={inst} className="flex items-start gap-2">
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <span>{inst}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {cfp.subjectSlugs.map((subSlug) => {
                          const sub = findBySlug(allSubjects, subSlug);
                          return (
                            <Link
                              key={subSlug}
                              to={`/subjects/${subSlug}`}
                              className="rounded-editorial border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-ink hover:border-primary hover:text-primary"
                            >
                              {sub?.name ?? subSlug}
                            </Link>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {cfp.specialIssueSlug && (
                          <Link
                            to={`/special-issues/${cfp.specialIssueSlug}`}
                            className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-3.5 py-2 text-xs font-semibold text-primary hover:border-primary hover:bg-lightBlue"
                          >
                            View Special Issue
                          </Link>
                        )}
                        {cfp.urgency !== 'Closed' && (
                          <Link
                            to={`/submit?journal=${cfp.journalSlug}${
                              cfp.specialIssueSlug
                                ? `&specialIssue=${cfp.specialIssueSlug}`
                                : ''
                            }`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-secondary"
                          >
                            <FileUp className="h-4 w-4" aria-hidden="true" />
                            <span>Submit Manuscript</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CallForPapersPage;
