import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Lock,
  MessageSquarePlus,
  Search,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { ADMIN_RUBRIC_CRITERIA } from '../../data/proposalSeeds';
import { useProposalStore } from '../../store/useProposalStore';
import { useToast } from '../../context/ToastContext';
import {
  WORKFLOW_STATUS_BY_CATEGORY,
  type EditorialDecision,
  type ProposalCategory,
  type ProposalStatus,
} from '@xilvoraink/contracts';
import {
  downloadProposalDocumentPreview,
  downloadProposalSummaryFile,
} from '../../services/proposalService';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';
import {
  ProposalCategoryBadge,
  ProposalStatusBadge,
} from '../../components/proposals/ProposalStatusBadge';

export function AdminProposalsPage() {
  const { showToast } = useToast();
  const proposals = useProposalStore((s) => s.proposals);
  const demoAdminSignedIn = useProposalStore((s) => s.demoAdminSignedIn);
  const toggleDemoAdminSession = useProposalStore((s) => s.toggleDemoAdminSession);
  const updateProposalStatus = useProposalStore((s) => s.updateProposalStatus);
  const addEditorialComment = useProposalStore((s) => s.addEditorialComment);
  const assignProposalReviewers = useProposalStore((s) => s.assignProposalReviewers);
  const saveProposalReview = useProposalStore((s) => s.saveProposalReview);
  const recordEditorialDecision = useProposalStore((s) => s.recordEditorialDecision);
  const updatePendingRequirements = useProposalStore(
    (s) => s.updatePendingRequirements,
  );

  const [categoryFilter, setCategoryFilter] = useState<'all' | ProposalCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedRefId, setSelectedRefId] = useState<string>(
    proposals[0]?.referenceId ?? '',
  );

  // Admin interactive action inputs
  const [nextStatus, setNextStatus] = useState<ProposalStatus>('Under Editorial Assessment');
  const [statusNote, setStatusNote] = useState('');
  const [reviewerInput, setReviewerInput] = useState('');
  const [requirementInput, setRequirementInput] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentVisibility, setCommentVisibility] = useState<'proposer' | 'internal'>(
    'internal',
  );
  const [decisionType, setDecisionType] = useState<EditorialDecision['decision']>(
    'Proceed to External Review',
  );
  const [decisionRationale, setDecisionRationale] = useState('');
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({});

  usePageSeo({
    title: 'Editorial Proposal Administration (Demo) | Xilvora Ink',
    description:
      'Demonstration editorial administration workspace for screening Book, Journal, and Conference Proceedings proposals.',
    canonicalPath: '/admin/proposals',
  });

  const filtered = useMemo(
    () =>
      proposals.filter((p) => {
        if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          p.referenceId.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.proposerName.toLowerCase().includes(q)
        );
      }),
    [proposals, categoryFilter, query],
  );

  const activeProposal =
    filtered.find((p) => p.referenceId === selectedRefId) ?? filtered[0] ?? null;

  const rubricCriteria = activeProposal
    ? ADMIN_RUBRIC_CRITERIA[activeProposal.category]
    : [];
  const validStatuses = activeProposal
    ? WORKFLOW_STATUS_BY_CATEGORY[activeProposal.category]
    : [];

  if (!demoAdminSignedIn) {
    return (
      <PageTransition>
        <PageHeader
          eyebrow="Restricted Administration Preview"
          badge="Demo Role Signed Out"
          title="Editorial Administration Locked (Demo)"
          subtitle="Enable the simulated Editorial Admin role below to inspect demonstration review workspaces. Real production systems require server-enforced RBAC authentication."
          breadcrumbs={[
            { label: 'Home', to: '/' },
            { label: 'Proposal Tracking', to: '/proposal-tracking' },
            { label: 'Admin Workspace' },
          ]}
        />
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
            <Lock className="mx-auto h-10 w-10 text-ink" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-ink">
              Activate Demo Editorial Admin Role
            </h2>
            <p className="mt-2 text-xs text-muted">
              Note: Frontend role switching is strictly for UI demonstration and does not represent backend security.
            </p>
            <button
              type="button"
              onClick={() => toggleDemoAdminSession(true)}
              className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink hover:bg-lime-hover"
            >
              Sign In as Demo Editorial Admin
            </button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Editorial Commissioning & Evaluation Workspace"
        badge="Demo Admin Role Active"
        title="Proposals Administration Dashboard"
        subtitle="Review incoming Book, Journal, and Conference proposals, assign reviewers, score category rubrics, log internal notes, and record editorial decisions."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Proposal Tracking', to: '/proposal-tracking' },
          { label: 'Admin Dashboard' },
        ]}
      >
        <Link
          to="/proposal-tracking"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Public Tracker View
        </Link>
        <button
          type="button"
          onClick={() => toggleDemoAdminSession(false)}
          className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 py-2 text-sm font-semibold text-page hover:bg-charcoal"
        >
          Lock Demo Admin View
        </button>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-card border border-ink/20 bg-surface p-4 text-xs text-charcoal">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
          <span>
            <strong>Prototype Security Disclosure:</strong> This workspace uses a simulated frontend admin role for demonstration only. In production deployment, all moderation routes, document downloads, and status changes must be authenticated via server-side RBAC.
          </span>
        </div>

        {/* Category Filter Tabs + Search */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${proposals.length})` },
                { id: 'book', label: 'Books' },
                { id: 'journal', label: 'Journals' },
                { id: 'conference', label: 'Conferences' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  categoryFilter === tab.id
                    ? 'bg-lime text-ink'
                    : 'border border-border bg-page text-charcoal hover:border-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, title, or proposer..."
              className="min-h-[42px] w-full rounded-full border border-border bg-page pl-10 pr-4 text-xs text-ink focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          {/* Left Proposals Queue */}
          <aside className="space-y-3">
            {filtered.map((item) => {
              const selected = activeProposal?.referenceId === item.referenceId;
              return (
                <button
                  key={item.referenceId}
                  type="button"
                  onClick={() => {
                    setSelectedRefId(item.referenceId);
                    setNextStatus(item.status);
                  }}
                  className={`w-full rounded-card border p-4 text-left transition-all ${
                    selected
                      ? 'border-ink bg-surface shadow-ambient'
                      : 'border-border bg-page hover:border-charcoal'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-ink">
                      {item.referenceId}
                    </span>
                    <ProposalCategoryBadge category={item.category} />
                  </div>
                  <p className="mt-2 font-editorial text-sm font-medium text-ink">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {item.proposerName} · {item.proposerEmail}
                  </p>
                  <div className="mt-2.5">
                    <ProposalStatusBadge status={item.status} />
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Category-Specific Evaluation Workspace */}
          {activeProposal ? (
            <div className="min-w-0 space-y-6 rounded-card border border-border bg-page p-6 shadow-ambient">
              {/* Top Dossier Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-ink">
                      {activeProposal.referenceId}
                    </span>
                    <ProposalCategoryBadge category={activeProposal.category} />
                    <ProposalStatusBadge status={activeProposal.status} />
                  </div>
                  <h2 className="mt-2 font-editorial text-2xl font-medium text-ink">
                    {activeProposal.title}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Proposer: {activeProposal.proposerName} ({activeProposal.proposerEmail})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadProposalSummaryFile(activeProposal)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export Dossier Summary</span>
                </button>
              </div>

              {/* Submitted Documents & Reviewer Assignment */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-card border border-border bg-surface p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Submitted Files ({activeProposal.data.documents.length})
                  </h3>
                  {activeProposal.data.documents.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {activeProposal.data.documents.map((doc) => (
                        <li
                          key={doc.id}
                          className="flex items-center justify-between gap-2 rounded-card border border-border bg-page px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {doc.fileName}
                            </p>
                            <p className="text-[11px] text-muted">{doc.slotLabel}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => downloadProposalDocumentPreview(doc)}
                            className="shrink-0 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-lime-hover"
                          >
                            Download
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-muted">
                      No file attachments stored on this proposal record.
                    </p>
                  )}
                </div>

                <div className="rounded-card border border-border bg-surface p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink">
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Assigned Reviewers ({activeProposal.assignedReviewers.length})</span>
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeProposal.assignedReviewers.map((rev) => (
                      <span
                        key={rev}
                        className="rounded-full border border-border bg-page px-3 py-0.5 text-xs font-medium text-ink"
                      >
                        {rev}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={reviewerInput}
                      onChange={(e) => setReviewerInput(e.target.value)}
                      placeholder="Add reviewer name..."
                      className="min-h-[38px] flex-1 rounded-full border border-border bg-page px-3.5 text-xs text-ink focus:border-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!reviewerInput.trim()) return;
                        assignProposalReviewers(activeProposal.referenceId, [
                          ...activeProposal.assignedReviewers,
                          reviewerInput.trim(),
                        ]);
                        setReviewerInput('');
                        showToast({
                          variant: 'success',
                          title: 'Reviewer Assigned (Demo)',
                        });
                      }}
                      className="rounded-full bg-ink px-4 text-xs font-bold text-page hover:bg-charcoal"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              </div>

              {/* Category-Specific Editorial Review Workspace */}
              <div className="rounded-card border border-border bg-surface p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {activeProposal.category.toUpperCase()} Review Rubric ({rubricCriteria.length} Criteria)
                  </span>
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {rubricCriteria.map((criterion) => {
                    const score = rubricScores[criterion.key] ?? 4;
                    return (
                      <div
                        key={criterion.key}
                        className="rounded-card border border-border bg-page p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-ink">{criterion.label}</span>
                          <span className="rounded-full bg-lime px-2 py-0.5 font-bold text-ink">
                            {score} / 5
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-muted">
                          {criterion.guidance}
                        </p>
                        <input
                          type="range"
                          min={1}
                          max={5}
                          value={score}
                          onChange={(e) =>
                            setRubricScores((prev) => ({
                              ...prev,
                              [criterion.key]: Number(e.target.value),
                            }))
                          }
                          aria-label={`Score ${criterion.label}`}
                          className="lime-slider mt-2 w-full"
                        />
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    saveProposalReview(activeProposal.referenceId, {
                      reviewerName: 'Demo Commissioning Editor',
                      reviewerRole: 'Internal Assessment',
                      criteriaScores: rubricCriteria.map((c) => ({
                        criterionKey: c.key,
                        criterionLabel: c.label,
                        score: rubricScores[c.key] ?? 4,
                        notes: '',
                      })),
                      overallRecommendation: 'Evaluated',
                      summaryComment: `${activeProposal.category.toUpperCase()} rubric logged cleanly.`,
                    });
                    showToast({
                      variant: 'success',
                      title: 'Rubric Scores Logged (Demo)',
                    });
                  }}
                  className="mt-4 inline-flex min-h-[38px] items-center rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
                >
                  Save Rubric Assessment ({activeProposal.reviews.length} logged)
                </button>
              </div>

              {/* Update Workflow Status & Request Information */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-card border border-border bg-page p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Update Workflow Status
                  </h3>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as ProposalStatus)}
                    className="min-h-[40px] w-full rounded-full border border-border bg-page px-3.5 text-xs font-semibold text-ink"
                  >
                    {validStatuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Stage update note for history timeline..."
                    className="min-h-[40px] w-full rounded-full border border-border bg-page px-3.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updateProposalStatus(
                        activeProposal.referenceId,
                        nextStatus,
                        nextStatus,
                        'Demo Editorial Admin',
                        statusNote || `Status transitioned to ${nextStatus}.`,
                      );
                      setStatusNote('');
                      showToast({
                        variant: 'success',
                        title: `Status Updated -> ${nextStatus}`,
                      });
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-full bg-ink px-4 text-xs font-bold text-page hover:bg-charcoal"
                  >
                    Update Status
                  </button>
                </div>

                <div className="space-y-3 rounded-card border border-border bg-page p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Request Additional Information
                  </h3>
                  <input
                    type="text"
                    value={requirementInput}
                    onChange={(e) => setRequirementInput(e.target.value)}
                    placeholder="e.g., Clarify permissions for Chapter 4 figures..."
                    className="min-h-[40px] w-full rounded-full border border-border bg-page px-3.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!requirementInput.trim()) return;
                      updatePendingRequirements(activeProposal.referenceId, [
                        ...activeProposal.pendingRequirements,
                        requirementInput.trim(),
                      ]);
                      setRequirementInput('');
                      showToast({
                        variant: 'info',
                        title: 'Additional Requirement Added',
                      });
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-full border border-ink px-4 text-xs font-bold text-ink hover:bg-surface"
                  >
                    Add Pending Requirement
                  </button>
                </div>
              </div>

              {/* Add Comment & Record Formal Decision */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-card border border-border bg-surface p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink">
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Editorial Comment</span>
                  </h3>
                  <select
                    value={commentVisibility}
                    onChange={(e) =>
                      setCommentVisibility(e.target.value as 'proposer' | 'internal')
                    }
                    className="min-h-[38px] w-full rounded-full border border-border bg-page px-3.5 text-xs font-semibold text-ink"
                  >
                    <option value="internal">Internal Editorial Note (Admin Only)</option>
                    <option value="proposer">Proposer-Visible Editorial Comment</option>
                  </select>
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Enter evaluation note or feedback..."
                    className="w-full rounded-card border border-border bg-page p-2.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!commentText.trim()) return;
                      addEditorialComment(activeProposal.referenceId, {
                        authorName: 'Demo Editorial Admin',
                        authorRole: 'Commissioning Desk',
                        visibility: commentVisibility,
                        text: commentText.trim(),
                      });
                      setCommentText('');
                      showToast({ variant: 'success', title: 'Comment Added' });
                    }}
                    className="rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-page hover:bg-charcoal"
                  >
                    Post Note
                  </button>
                </div>

                <div className="space-y-3 rounded-card border border-border bg-surface p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Record Editorial Decision (Demo)</span>
                  </h3>
                  <select
                    value={decisionType}
                    onChange={(e) =>
                      setDecisionType(
                        e.target.value as EditorialDecision['decision'],
                      )
                    }
                    className="min-h-[38px] w-full rounded-full border border-border bg-page px-3.5 text-xs font-semibold text-ink"
                  >
                    <option value="Proceed to External Review">Proceed to External Review</option>
                    <option value="Request Additional Information">Request Additional Information</option>
                    <option value="Request Revisions">Request Revisions</option>
                    <option value="Provisionally Accept">Provisionally Accept</option>
                    <option value="Accept Proposal">Accept Proposal</option>
                    <option value="Decline Proposal">Decline Proposal</option>
                  </select>
                  <textarea
                    rows={2}
                    value={decisionRationale}
                    onChange={(e) => setDecisionRationale(e.target.value)}
                    placeholder="Summarize committee rationale..."
                    className="w-full rounded-card border border-border bg-page p-2.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!decisionRationale.trim()) return;
                      const mappedStatus: ProposalStatus =
                        decisionType === 'Proceed to External Review'
                          ? activeProposal.category === 'conference'
                            ? 'Under Editorial Assessment'
                            : 'Under External Review'
                          : decisionType === 'Request Additional Information'
                            ? 'Additional Information Required'
                            : decisionType === 'Request Revisions'
                              ? 'Revisions Requested'
                              : decisionType === 'Provisionally Accept'
                                ? 'Provisionally Accepted'
                                : decisionType === 'Accept Proposal'
                                  ? 'Accepted'
                                  : 'Rejected';
                      recordEditorialDecision(
                        activeProposal.referenceId,
                        {
                          decision: decisionType,
                          decidedBy: 'Demo Commissioning Committee',
                          rationale: decisionRationale.trim(),
                        },
                        mappedStatus,
                      );
                      setDecisionRationale('');
                      showToast({
                        variant: 'success',
                        title: `Decision Logged (${decisionType})`,
                      });
                    }}
                    className="rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
                  >
                    Record Decision &amp; Update History
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
              No proposals match your filter criteria.
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

export default AdminProposalsPage;
