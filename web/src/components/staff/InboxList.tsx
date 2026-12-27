import { INBOX_PAGE_SIZE } from '@xilvoraink/contracts';
import type { ReactNode } from 'react';
import { describeError } from '../../api/client';
import { useInboxList } from '../../staff/inbox';
import { FormError, SECONDARY_BUTTON } from '../account/fields';
import { Pagination } from '../common/Pagination';

interface InboxListProps<T> {
  path: string;
  params: Record<string, string>;
  page: number;
  onPageChange: (page: number) => void;
  keyOf: (item: T) => string;
  children: (item: T) => ReactNode;
}

export function InboxList<T>({ path, params, page, onPageChange, keyOf, children }: InboxListProps<T>) {
  const { data, error, isPlaceholderData, refetch } = useInboxList<T>(path, {
    ...params,
    page: String(page),
  });
  if (error && !data) {
    return (
      <div className="space-y-3">
        <FormError message={describeError(error)} />
        <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON}>
          Try again
        </button>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-muted">Loading…</p>;
  const total = data.meta?.total ?? 0;
  if (data.data.length === 0) {
    return (
      <div className="space-y-3 rounded-card bg-surface p-6 text-sm text-muted">
        <p>Nothing here.</p>
        {page > 1 && (
          <button type="button" onClick={() => onPageChange(1)} className={SECONDARY_BUTTON}>
            Go to the first page
          </button>
        )}
      </div>
    );
  }
  return (
    <div aria-busy={isPlaceholderData} className={isPlaceholderData ? 'opacity-50' : ''}>
      <ul className="space-y-3">
        {data.data.map((item) => (
          <li key={keyOf(item)} className="rounded-card border border-border bg-page p-5">
            {children(item)}
          </li>
        ))}
      </ul>
      <Pagination
        className="mt-6"
        currentPage={page}
        totalPages={Math.ceil(total / INBOX_PAGE_SIZE)}
        totalItems={total}
        pageSize={INBOX_PAGE_SIZE}
        onPageChange={onPageChange}
      />
    </div>
  );
}
