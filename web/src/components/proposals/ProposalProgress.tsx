export interface ProposalProgressProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
}

export function ProposalProgress({
  currentStep,
  totalSteps,
  stepTitle,
}: ProposalProgressProps) {
  const percent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-ink">
        <span>
          Step {currentStep} of {totalSteps}: {stepTitle}
        </span>
        <span className="tabular-nums text-muted">{percent}%</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-soft">
        <div
          className="h-full rounded-full bg-lime transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
