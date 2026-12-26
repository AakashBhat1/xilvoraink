import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, type LucideIcon } from 'lucide-react';

export interface ProposalLandingCardProps {
  title: string;
  description: string;
  formats: string[];
  ctaLabel: string;
  ctaTo: string;
  exploreLabel?: string;
  exploreTo?: string;
  icon: LucideIcon;
  badgeText?: string;
}

export function ProposalLandingCard({
  title,
  description,
  formats,
  ctaLabel,
  ctaTo,
  exploreLabel,
  exploreTo,
  icon: Icon,
  badgeText,
}: ProposalLandingCardProps) {
  return (
    <article className="ambient-card flex h-full flex-col justify-between rounded-card border border-border bg-page p-6 sm:p-7 transition-colors hover:border-ink">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          {badgeText && (
            <span className="rounded-full bg-lime px-3 py-0.5 text-[11px] font-bold text-ink">
              {badgeText}
            </span>
          )}
        </div>

        <h3 className="mt-5 text-2xl font-bold text-ink">{title}</h3>
        <p className="mt-2 font-editorial text-sm leading-relaxed text-charcoal">
          {description}
        </p>

        <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm text-ink">
          {formats.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-border pt-4">
        <Link
          to={ctaTo}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {exploreLabel && exploreTo && (
          <Link
            to={exploreTo}
            className="inline-flex min-h-[38px] w-full items-center justify-center rounded-full border border-border px-4 text-xs font-semibold text-ink hover:border-ink"
          >
            {exploreLabel} →
          </Link>
        )}
      </div>
    </article>
  );
}
