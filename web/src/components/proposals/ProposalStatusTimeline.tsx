import { CheckCircle2, Clock } from 'lucide-react';
import {
  WORKFLOW_STATUS_BY_CATEGORY,
  type ProposalCategory,
  type ProposalStatus,
  type ProposalStatusHistoryEntry,
} from '@xilvoraink/contracts';
import { formatMoment } from '../../utils/dates';

export interface ProposalStatusTimelineProps {
  category: ProposalCategory;
  currentStatus: ProposalStatus;
  history: ProposalStatusHistoryEntry[];
}

export function ProposalStatusTimeline({
  category,
  currentStatus,
  history,
}: ProposalStatusTimelineProps) {
  const categoryStages = WORKFLOW_STATUS_BY_CATEGORY[category].filter(
    (s) =>
      s !== 'Rejected' &&
      s !== 'Withdrawn' &&
      s !== 'Additional Information Required' &&
      s !== 'Revisions Requested',
  );
  const currentIdx = (categoryStages as ProposalStatus[]).indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {/* Category-specific stage progression bar */}
      <div className="rounded-card border border-border bg-surface p-4 sm:p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
          Workflow Stages ({category.toUpperCase()} — Simulated Status Pipeline)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {categoryStages.map((stage, idx) => {
            const reached = currentIdx >= 0 && idx <= currentIdx;
            const isCurrent = stage === currentStatus;
            return (
              <div
                key={stage}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  isCurrent
                    ? 'bg-lime font-bold text-ink ring-1 ring-ink/30'
                    : reached
                      ? 'bg-ink text-page'
                      : 'border border-border bg-page text-muted'
                }`}
              >
                {reached ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Clock className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{stage}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chronological event feed */}
      <ol className="relative space-y-5 border-l border-border pl-5">
        {history.map((entry) => (
          <li key={entry.id} className="relative">
            <span
              className="absolute -left-[25px] top-1 flex h-3 w-3 rounded-full bg-lime ring-2 ring-ink"
              aria-hidden="true"
            />
            <div className="rounded-card border border-border bg-page p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-ink">{entry.stageLabel}</span>
                <span className="text-muted">
                  {formatMoment(entry.timestamp)} · Simulated Log
                </span>
              </div>
              <p className="mt-1 text-sm text-charcoal">{entry.note}</p>
              <p className="mt-1 text-[11px] text-muted">
                Recorded by: {entry.actor}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
