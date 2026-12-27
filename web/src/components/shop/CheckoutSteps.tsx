import { Check, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const STEPS = [
  { label: 'Cart', to: '/cart' },
  { label: 'Details', to: '/checkout' },
  { label: 'Confirmation' },
] as const;

/** Where the customer is on the way to an order. `current` counts from 1. */
export function CheckoutSteps({ current, canContinue = true }: { current: 1 | 2; canContinue?: boolean }) {
  return (
    <nav
      aria-label="Checkout progress"
      className="inline-flex items-center self-start rounded-full border border-border bg-page p-1.5 shadow-ambient sm:self-auto"
    >
      {STEPS.map((step, index) => {
        const number = index + 1;
        const active = number === current;
        const content = (
          <>
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                active ? 'bg-ink text-white' : 'bg-surface text-muted'
              }`}
            >
              {number < current ? <Check className="h-3 w-3" aria-hidden="true" /> : number}
            </span>
            <span>{step.label}</span>
          </>
        );
        const look = `inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs ${
          active ? 'bg-lime font-bold text-ink' : 'font-medium text-muted'
        }`;
        const linked = !active && 'to' in step && (number < current || canContinue);
        return (
          <span key={step.label} className="inline-flex items-center">
            {index > 0 && <ChevronRight className="mx-1 h-4 w-4 text-muted" aria-hidden="true" />}
            {linked ? (
              <Link to={step.to} className={`${look} hover:text-ink`}>
                {content}
              </Link>
            ) : (
              <span aria-current={active ? 'step' : undefined} className={look}>
                {content}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
