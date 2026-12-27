import type { Inquiry } from '@xilvoraink/contracts';
import { formatMoment } from '../../utils/dates';
import { HandledButton } from './HandledButton';

export function InquiryCard({ inquiry }: { inquiry: Inquiry }) {
  const { reference, email, subject } = inquiry;
  const reply = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject} (${reference})`)}`;
  return (
    <article className="space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted">
            {reference} · {formatMoment(inquiry.receivedAt)}
          </p>
          <h3 className="mt-1 break-words text-base font-bold text-ink">{subject}</h3>
          <p className="mt-0.5 break-words text-sm text-charcoal">
            {inquiry.name}
            {inquiry.organisation && `, ${inquiry.organisation}`} ·{' '}
            <a href={reply} className="break-all font-semibold underline">
              {email}
            </a>
          </p>
        </div>
        <HandledButton
          path={`/staff/inquiries/${inquiry.id}`}
          label={reference}
          handled={inquiry.handledAt !== null}
        />
      </header>
      {inquiry.topic !== subject && (
        <span className="inline-block rounded-full border border-border bg-surface px-3 py-0.5 text-xs font-medium text-ink">
          {inquiry.topic}
        </span>
      )}
      {inquiry.message && (
        <p className="whitespace-pre-wrap break-words rounded-card bg-surface p-4 text-sm text-ink">
          {inquiry.message}
        </p>
      )}
    </article>
  );
}
