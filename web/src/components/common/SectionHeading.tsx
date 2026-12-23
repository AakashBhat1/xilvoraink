import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  as?: 'h2' | 'h3';
  className?: string;
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  actionLabel,
  actionTo,
  as = 'h2',
  className = '',
}: SectionHeadingProps) {
  const HeadingTag = as;

  return (
    <div
      className={`flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="max-w-2xl min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-olive">
            {eyebrow}
          </p>
        )}
        <HeadingTag className="font-sans text-2xl font-bold tracking-tight text-ink sm:text-[2rem] sm:leading-tight">
          {title}
        </HeadingTag>
        {description && (
          <p className="mt-1.5 font-sans text-sm text-muted sm:text-base">
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4 transition-colors hover:text-olive sm:self-end"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default SectionHeading;
