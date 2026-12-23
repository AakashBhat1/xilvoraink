export interface LoadingSkeletonProps {
  variant?: 'page' | 'card' | 'list' | 'article';
  count?: number;
  className?: string;
}

export function LoadingSkeleton({
  variant = 'page',
  count = 3,
  className = '',
}: LoadingSkeletonProps) {
  const items = Array.from({ length: Math.max(1, count) });

  if (variant === 'card') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading content"
        className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}
      >
        {items.map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-card border border-border bg-white p-5 motion-reduce:animate-none"
          >
            <div className="mb-3 h-4 w-24 rounded bg-surface" />
            <div className="mb-2 h-5 w-4/5 rounded bg-border/70" />
            <div className="mb-4 h-4 w-2/3 rounded bg-surface" />
            <div className="h-16 w-full rounded bg-surface" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading list"
        className={`divide-y divide-border rounded-card border border-border bg-white ${className}`}
      >
        {items.map((_, index) => (
          <div
            key={index}
            className="animate-pulse p-5 motion-reduce:animate-none"
          >
            <div className="mb-2 h-3.5 w-28 rounded bg-surface" />
            <div className="mb-2 h-5 w-3/4 rounded bg-border/70" />
            <div className="h-4 w-1/2 rounded bg-surface" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'article') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading article"
        className={`mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8 ${className}`}
      >
        <div className="animate-pulse space-y-6 motion-reduce:animate-none">
          <div className="h-4 w-48 rounded bg-surface" />
          <div className="h-9 w-3/4 rounded bg-border/70" />
          <div className="h-5 w-1/2 rounded bg-surface" />
          <div className="grid gap-8 pt-4 lg:grid-cols-[260px_1fr]">
            <div className="h-64 rounded-card border border-border bg-surface" />
            <div className="space-y-4">
              <div className="h-4 w-full rounded bg-surface" />
              <div className="h-4 w-11/12 rounded bg-surface" />
              <div className="h-4 w-10/12 rounded bg-surface" />
              <div className="h-40 w-full rounded-card border border-border bg-surface" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className={`animate-pulse motion-reduce:animate-none ${className}`}
    >
      <div className="border-b border-border bg-surface py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-3 h-4 w-40 rounded bg-border/70" />
          <div className="mb-3 h-8 w-2/3 rounded bg-border/80" />
          <div className="h-5 w-1/2 rounded bg-border/60" />
        </div>
      </div>
      <div className="mx-auto grid max-w-container gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {items.map((_, index) => (
          <div
            key={index}
            className="h-48 rounded-card border border-border bg-surface/60"
          />
        ))}
      </div>
    </div>
  );
}

export default LoadingSkeleton;
