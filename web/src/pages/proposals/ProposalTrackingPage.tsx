import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Download,
  FileCheck2,
  MessageSquare,
  Search,
} from 'lucide-react';
import { useProposalStore } from '../../store/useProposalStore';
import { downloadProposalSummaryFile } from '../../services/proposalService';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';
import {
  ProposalCategoryBadge,
  ProposalStatusBadge,
} from '../../components/proposals/ProposalStatusBadge';
import { ProposalStatusTimeline } from '../../components/proposals/ProposalStatusTimeline';

export function ProposalTrackingPage() {
  const { proposalId } = useParams<{ proposalId?: string }>();
  const navigate = useNavigate();

  const proposals = useProposalStore((s) => s.proposals);
  const findProposalsByQuery = useProposalStore((s) => s.findProposalsByQuery);

  const [query, setQuery] = useState<string>(proposalId ?? '');
  const [selectedRefId, setSelectedRefId] = useState<string>(
    proposalId ?? proposals[0]?.referenceId ?? '',
  );

  useEffect(() => {
    if (proposalId) {
      setQuery(proposalId);
      setSelectedRefId(proposalId);
    }
  }, [proposalId]);

  usePageSeo({
    title: 'Proposal Tracking Portal (Demo) | Xilvora Ink',
    description:
      'Track Book, New Journal, and Conference Proceedings proposal statuses, evaluation stages, editorial notes, and decision history.',
    canonicalPath: proposalId
      ? `/proposal-tracking/${proposalId}`
      : '/proposal-tracking',
  });

  const matchingRecords = findProposalsByQuery(query);
  const activeRecord =
    matchingRecords.find(
      (r) => r.referenceId.toLowerCase() === selectedRefId.toLowerCase(),
    ) ??
    matchingRecords[0] ??
    null;

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Proposal Tracking Center"
        badge="Simulated Editorial Tracking"
        title="Track Your Publishing Proposal"
        subtitle="Look up Book, Journal, or Conference proposals by Reference ID (e.g., BOOK-2026-0001) or Proposer Email."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Proposal Tracking' },
        ]}
      >
        <Link
          to="/admin/proposals"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Demo Editorial Admin
        </Link>
        <Link
          to="/submit-proposal"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
        >
          Submit New Proposal
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Search & Quick Sample Reference Chips */}
        <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Proposal Reference ID (BOOK-2026-0001, JOUR-2026-0001, CONF-2026-0001) or email..."
              aria-label="Search proposals by reference ID or email"
              className="min-h-[48px] w-full rounded-full border border-border bg-page pl-12 pr-5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-muted">Demo Quick Lookup:</span>
            {proposals.slice(0, 5).map((item) => (
              <button
                key={item.referenceId}
                type="button"
                onClick={() => {
                  setQuery(item.referenceId);
                  setSelectedRefId(item.referenceId);
                  navigate(`/proposal-tracking/${item.referenceId}`);
                }}
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                  activeRecord?.referenceId === item.referenceId
                    ? 'bg-lime text-ink'
                    : 'border border-border bg-page text-ink hover:border-ink'
                }`}
              >
                {item.referenceId}
              </button>
            ))}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  navigate('/proposal-tracking');
                }}
                className="px-2 text-xs font-semibold text-muted hover:text-ink"
              >
                Show All ({proposals.length})
              </button>
            )}
          </div>
        </div>

        {/* Simulated Status Disclosure */}
        <div className="rounded-card border border-ink/20 bg-page p-4 text-xs text-charcoal">
          <strong>Client-Side Demonstration Notice:</strong> All proposal statuses, timestamps, editorial comments, and decision logs displayed below are persisted locally in browser storage for UI demonstration and do not represent live editorial office decisions.
        </div>

        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          {/* Left Matching Proposal Cards */}
          <aside className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Matching Records ({matchingRecords.length})
            </h2>
            {matchingRecords.length === 0 ? (
              <div className="rounded-card border border-border bg-surface p-6 text-center text-sm text-muted">
                No proposals matched &ldquo;{query}&rdquo;.
              </div>
            ) : (
              matchingRecords.map((rec) => {
                const isSelected = activeRecord?.referenceId === rec.referenceId;
                return (
                  <button
                    key={rec.referenceId}
                    type="button"
                    onClick={() => {
                      setSelectedRefId(rec.referenceId);
                      navigate(`/proposal-tracking/${rec.referenceId}`);
                    }}
                    className={`w-full rounded-card border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-ink bg-surface shadow-ambient'
                        : 'border-border bg-page hover:border-charcoal'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink">
                        {rec.referenceId}
                      </span>
                      <ProposalCategoryBadge category={rec.category} />
                    </div>
                    <p className="mt-2 font-editorial text-base font-medium text-ink">
                      {rec.title}
                    </p>
                    <p className="mt-1 text-xs text-muted">{rec.proposerName}</p>
                    <div className="mt-3">
                      <ProposalStatusBadge status={rec.status} />
                    </div>
                  </button>
                );
              })
            )}
          </aside>

          {/* Right Detailed Status Inspection */}
          <div className="min-w-0 space-y-6">
            {activeRecord ? (
              <div className="space-y-6 rounded-card border border-border bg-page p-6 shadow-ambient sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">
                        {activeRecord.referenceId}
                      </span>
                      <ProposalCategoryBadge category={activeRecord.category} />
                      <ProposalStatusBadge status={activeRecord.status} />
                    </div>
                    <h2 className="mt-2 font-editorial text-2xl font-medium text-ink">
                      {activeRecord.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Submitted {new Date(activeRecord.submittedAt).toLocaleDateString()} · Last Updated {new Date(activeRecord.lastUpdatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadProposalSummaryFile(activeRecord)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-ink px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Summary</span>
                  </button>
                </div>

                <dl className="grid gap-4 rounded-card bg-surface p-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="font-semibold text-muted">Proposer Contact</dt>
                    <dd className="mt-0.5 font-bold text-ink">
                      {activeRecord.proposerName}
                    </dd>
                    <dd className="text-muted">{activeRecord.proposerEmail}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted">Editorial Department</dt>
                    <dd className="mt-0.5 font-bold text-ink">
                      {activeRecord.editorialDepartment}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted">Current Stage</dt>
                    <dd className="mt-0.5 font-bold text-ink">
                      {activeRecord.currentStage}
                    </dd>
                  </div>
                </dl>

                {activeRecord.pendingRequirements.length > 0 && (
                  <div className="rounded-card border border-warning/40 bg-warning/5 p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-warning">
                      <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Pending Action / Additional Requirements</span>
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink">
                      {activeRecord.pendingRequirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <ProposalStatusTimeline
                  category={activeRecord.category}
                  currentStatus={activeRecord.status}
                  history={activeRecord.statusHistory}
                />

                {activeRecord.comments.filter((c) => c.visibility === 'proposer')
                  .length > 0 && (
                  <div className="space-y-3 border-t border-border pt-5">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>Editorial Comments</span>
                    </h3>
                    {activeRecord.comments
                      .filter((c) => c.visibility === 'proposer')
                      .map((c) => (
                        <div
                          key={c.id}
                          className="rounded-card border border-border bg-surface p-4 text-sm"
                        >
                          <div className="flex justify-between text-xs text-muted">
                            <span className="font-bold text-ink">
                              {c.authorName} · {c.authorRole}
                            </span>
                            <span>{new Date(c.timestamp).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-1.5 text-charcoal">{c.text}</p>
                        </div>
                      ))}
                  </div>
                )}

                {activeRecord.decisions.length > 0 && (
                  <div className="space-y-3 border-t border-border pt-5">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                      <span>Recorded Decision History (Simulated)</span>
                    </h3>
                    {activeRecord.decisions.map((dec) => (
                      <div
                        key={dec.id}
                        className="rounded-card border border-border bg-page p-4 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                            {dec.decision}
                          </span>
                          <span className="text-xs text-muted">
                            {dec.decidedBy} ·{' '}
                            {new Date(dec.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-2 text-charcoal">{dec.rationale}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
                Enter or click a Proposal Reference ID on the left to inspect its evaluation status timeline.
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default ProposalTrackingPage;
