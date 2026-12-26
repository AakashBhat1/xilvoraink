import { BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionTo?: string;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
  icon,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-card border border-border bg-surface/60 px-6 py-12 text-center ${className}`}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white text-primary">
        {icon ?? <BookOpen className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h2 className="font-serif text-lg font-bold text-navy sm:text-xl">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md font-editorial text-sm leading-relaxed text-muted sm:text-base">
        {description}
      </p>

      {actionLabel && (onAction || actionTo) && (
        <div className="mt-6 flex justify-center">
          {actionTo ? (
            <Link
              to={actionTo}
              className="inline-flex min-h-[44px] items-center justify-center rounded-editorial bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex min-h-[44px] items-center justify-center rounded-editorial bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
