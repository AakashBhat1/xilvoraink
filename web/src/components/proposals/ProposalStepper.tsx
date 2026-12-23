import { Check } from 'lucide-react';

export interface StepDefinition {
  number: number;
  title: string;
  description: string;
}

export interface ProposalStepperProps {
  steps: StepDefinition[];
  currentStep: number;
  completedSteps: number[];
  onStepSelect: (step: number) => void;
}

export function ProposalStepper({
  steps,
  currentStep,
  completedSteps,
  onStepSelect,
}: ProposalStepperProps) {
  return (
    <nav aria-label="Proposal Form Steps" className="space-y-1.5">
      {steps.map((step) => {
        const isCurrent = step.number === currentStep;
        const isDone = completedSteps.includes(step.number) && !isCurrent;
        return (
          <button
            key={step.number}
            type="button"
            onClick={() => onStepSelect(step.number)}
            className={`flex w-full items-start gap-3 rounded-card border p-3 text-left transition-all ${
              isCurrent
                ? 'border-ink bg-page shadow-ambient'
                : 'border-transparent hover:border-border hover:bg-page/70'
            }`}
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                isCurrent
                  ? 'bg-lime text-ink'
                  : isDone
                    ? 'bg-ink text-page'
                    : 'bg-surface-soft text-muted'
              }`}
            >
              {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.number}
            </span>
            <span className="min-w-0">
              <span
                className={`block text-xs font-bold ${
                  isCurrent ? 'text-ink' : 'text-charcoal'
                }`}
              >
                {step.title}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                {step.description}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
