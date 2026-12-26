import type { ProposalCategory, ProposalStatus } from '@xilvoraink/contracts';

const STATUS_STYLE: Record<ProposalStatus, string> = {
  Draft: 'bg-surface-soft text-charcoal border-border',
  Submitted: 'bg-surface text-ink border-ink/30',
  'Initial Screening': 'bg-surface text-ink border-ink/40',
  'Under Editorial Assessment': 'bg-ink text-page border-ink',
  'Additional Information Required': 'bg-warning/15 text-warning border-warning/40',
  'Under External Review': 'bg-ink text-lime border-ink',
  'Editorial Decision Pending': 'bg-lime/60 text-ink border-ink/30',
  'Revisions Requested': 'bg-warning/15 text-warning border-warning/40',
  'Provisionally Accepted': 'bg-lime text-ink border-ink/20',
  Accepted: 'bg-lime font-bold text-ink border-ink/20',
  Contracting: 'bg-lime font-bold text-ink border-ink/30',
  Production: 'bg-lime font-bold text-ink border-ink',
  Rejected: 'bg-error/15 text-error border-error/30',
  Withdrawn: 'bg-surface-soft text-muted border-border',
};

export function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${
        STATUS_STYLE[status] ?? 'bg-surface text-ink border-border'
      }`}
    >
      {status} (Demo)
    </span>
  );
}

export function ProposalCategoryBadge({ category }: { category: ProposalCategory }) {
  const label =
    category === 'book'
      ? 'Book Proposal'
      : category === 'journal'
        ? 'Journal Launch'
        : 'Conference Proceedings';
  return (
    <span className="inline-flex items-center rounded-full bg-surface-soft px-3 py-0.5 text-xs font-semibold text-ink">
      {label}
    </span>
  );
}
