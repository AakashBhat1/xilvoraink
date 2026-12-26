import { AlertCircle, Home, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  homeTo?: string;
  className?: string;
}

export function ErrorState({
  title = 'Publication Record Not Found',
  message,
  onRetry,
  homeTo = '/',
  className = '',
}: ErrorStateProps) {
  return (
    <section
      className={`mx-auto my-10 max-w-2xl rounded-card border border-border bg-white p-6 text-center shadow-sm sm:p-10 ${className}`}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-error/25 bg-red-50 text-error">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-xl font-bold text-navy sm:text-2xl">
        {title}
      </h1>
      <p className="mx-auto mt-3 max-w-lg font-editorial text-base leading-relaxed text-muted">
        {message}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-surface px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-primary hover:text-primary"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}
        <Link
          to={homeTo}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-secondary"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Return to Home</span>
        </Link>
        <Link
          to="/search"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-lightBlue"
        >
          Search Catalog
        </Link>
      </div>
    </section>
  );
}

export default ErrorState;
