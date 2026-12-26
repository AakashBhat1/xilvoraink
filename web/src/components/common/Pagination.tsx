import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function buildPageList(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) {
    pages.push('ellipsis');
  }

  for (let page = left; page <= right; page += 1) {
    pages.push(page);
  }

  if (right < total - 1) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}: PaginationProps) {
  if (totalItems <= 0) {
    return null;
  }

  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotalPages);
  const startItem = (safeCurrent - 1) * pageSize + 1;
  const endItem = Math.min(safeCurrent * pageSize, totalItems);
  const pages = buildPageList(safeCurrent, safeTotalPages);

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col items-start justify-between gap-4 border-t border-border pt-5 sm:flex-row sm:items-center ${className}`}
    >
      <p className="text-sm text-muted">
        Showing <span className="font-semibold text-ink">{startItem}</span>–
        <span className="font-semibold text-ink">{endItem}</span> of{' '}
        <span className="font-semibold text-ink">{totalItems}</span> results
      </p>

      {safeTotalPages > 1 && (
        <ul className="flex flex-wrap items-center gap-1.5">
          <li>
            <button
              type="button"
              onClick={() => onPageChange(safeCurrent - 1)}
              disabled={safeCurrent <= 1}
              aria-label="Previous page"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border bg-page px-4 text-sm font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>
          </li>

          {pages.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <li
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="px-2 text-sm text-muted"
              >
                …
              </li>
            ) : (
              <li key={entry}>
                <button
                  type="button"
                  onClick={() => onPageChange(entry)}
                  aria-current={entry === safeCurrent ? 'page' : undefined}
                  aria-label={`Page ${entry}`}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors ${
                    entry === safeCurrent
                      ? 'bg-lime font-bold text-ink'
                      : 'border border-transparent bg-page font-medium text-ink hover:bg-surface'
                  }`}
                >
                  {entry}
                </button>
              </li>
            ),
          )}

          <li>
            <button
              type="button"
              onClick={() => onPageChange(safeCurrent + 1)}
              disabled={safeCurrent >= safeTotalPages}
              aria-label="Next page"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 text-sm font-medium text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        </ul>
      )}
    </nav>
  );
}

export default Pagination;
