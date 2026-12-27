import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, FileCheck2, FilePlus2, Search } from 'lucide-react';
import { usePublishingStore } from '../store/usePublishingStore';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import type { DemoSubmissionRecord } from '../types/publishing';
import { formatMoment } from '../utils/dates';

const STATUS_BADGE: Record<DemoSubmissionRecord['status'], string> = {
  'Initial Technical Check (Demo)': 'bg-surface-soft text-ink',
  'Under Peer Review (Demo)': 'bg-ink text-page',
  'Minor Revision Requested (Demo)': 'bg-lime text-ink',
  'Accepted — In Production (Demo)': 'bg-lime text-ink font-bold',
};

export function AuthorSubmissionsPage() {
  const submittedManuscripts = usePublishingStore((s) => s.submittedManuscripts);
  const submissionDraft = usePublishingStore((s) => s.submissionDraft);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    submittedManuscripts[0]?.id ?? '',
  );

  usePageSeo({
    title: 'My Manuscript Submissions (Demo)',
    description:
      'Track client-side manuscript submissions, peer review status milestones, editorial notes, and saved drafts in the Xilvora Ink Author Portal.',
    canonicalPath: '/author/submissions',
    ogType: 'website',
  });

  const filtered = submittedManuscripts.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.manuscriptTitle.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.journalTitle.toLowerCase().includes(q)
    );
  });

  const activeRecord =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div>
      <PageHeader
        eyebrow="Author Submissions Workspace"
        badge="Client-Side Demo"
        title="Manuscript Submission Tracker"
        subtitle="Review status progress, editorial screening notes, and incomplete manuscript drafts saved in your browser."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'For Authors', to: '/authors' },
          { label: 'Submissions' },
        ]}
      >
        <Link
          to="/authors"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          For Authors Hub
        </Link>
        <Link
          to="/submit"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>New Submission</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Saved Draft Banner */}
        {submissionDraft && (submissionDraft.title || submissionDraft.abstract) && (
          <div className="flex flex-col gap-4 rounded-card border border-ink/20 bg-surface-soft p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Saved Local Draft (Step {submissionDraft.step} of 10)
              </span>
              <h2 className="mt-2 font-editorial text-lg font-medium text-ink">
                {submissionDraft.title || 'Untitled Manuscript Draft'}
              </h2>
              <p className="text-xs text-muted">
                Last auto-saved {formatMoment(submissionDraft.updatedAt)}
              </p>
            </div>
            <Link
              to="/submit"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-page hover:bg-charcoal"
            >
              Resume Draft →
            </Link>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
          {/* List Panel */}
          <div className="space-y-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by manuscript ID, title, or journal..."
                aria-label="Filter manuscript submissions"
                className="min-h-[44px] w-full rounded-full border border-border bg-page pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            <div className="space-y-3">
              {filtered.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedId(rec.id)}
                    className={`w-full rounded-card border p-5 text-left transition-all ${
                      isSelected
                        ? 'border-ink bg-surface shadow-ambient'
                        : 'border-border bg-page hover:border-charcoal'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-muted">
                        {rec.id}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[rec.status]
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                    <h3 className="mt-2 font-editorial text-lg font-medium text-ink">
                      {rec.manuscriptTitle}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {rec.journalTitle} · {rec.articleType} · Submitted {rec.submittedDate}
                    </p>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-medium text-muted">
                        <span>Workflow Progress</span>
                        <span>{rec.reviewProgressPercent}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-soft">
                        <div
                          className="h-full rounded-full bg-lime"
                          style={{ width: `${rec.reviewProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail Inspector */}
          <div>
            {activeRecord ? (
              <article className="sticky top-[96px] rounded-card border border-border bg-surface p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <FileCheck2 className="h-4 w-4 text-ink" aria-hidden="true" />
                  <span>Submission Inspection ({activeRecord.id})</span>
                </div>
                <h2 className="mt-3 font-editorial text-xl font-medium text-ink">
                  {activeRecord.manuscriptTitle}
                </h2>
                <p className="mt-1 text-xs text-charcoal">
                  {activeRecord.authorsSummary}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 rounded-card border border-border bg-page p-4 text-xs">
                  <div>
                    <dt className="text-muted">Target Journal</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      <Link
                        to={`/journals/${activeRecord.journalSlug}`}
                        className="hover:underline"
                      >
                        {activeRecord.journalTitle}
                      </Link>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Article Type</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {activeRecord.articleType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Submitted</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {activeRecord.submittedDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Last Updated</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {activeRecord.lastUpdated}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
                    Editorial Status Note (Demo)
                  </h3>
                  <p className="mt-1.5 flex items-start gap-2 rounded-card border border-border bg-page p-3.5 text-sm text-charcoal">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink"
                      aria-hidden="true"
                    />
                    <span>{activeRecord.editorialDecisionNote}</span>
                  </p>
                </div>

                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
                    Abstract Excerpt
                  </h3>
                  <p className="mt-1.5 font-editorial text-sm leading-relaxed text-charcoal">
                    {activeRecord.abstract}
                  </p>
                </div>

                {activeRecord.keywords.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeRecord.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-border bg-page px-2.5 py-0.5 text-xs text-muted"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ) : (
              <div className="rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
                No matching manuscript submission records found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthorSubmissionsPage;
