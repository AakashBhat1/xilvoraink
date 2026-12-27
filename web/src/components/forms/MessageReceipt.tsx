import type { InquiryReceipt } from '@xilvoraink/contracts';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useAccount } from '../../account/session';
import { formatMoment } from '../../utils/dates';

interface MessageReceiptProps {
  receipt: InquiryReceipt;
  /** Where we will answer. */
  email: string;
  details: { label: string; value: string }[];
  actions: ReactNode;
}

/** Shown only after the server has saved the message. */
export function MessageReceipt({ receipt, email, details, actions }: MessageReceiptProps) {
  const { emailDelayed, demo } = useAccount();
  const heading = useRef<HTMLHeadingElement>(null);
  // The form that had the focus is gone.
  useEffect(() => heading.current?.focus(), []);

  const rows = [
    { label: 'Reference', value: receipt.reference },
    { label: 'Received', value: formatMoment(receipt.receivedAt) },
    ...details,
  ];
  return (
    <section
      aria-label="Message received"
      className="rounded-card border border-success/40 bg-page p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 ref={heading} tabIndex={-1} className="font-serif text-xl font-bold text-navy focus:outline-none">
            We Received Your Message
          </h2>
          <p className="mt-1 text-sm text-ink">
            {demo ? (
              'This is a demo, so nobody will answer. Choose “Try as staff” to see it in the staff inbox.'
            ) : (
              <>
                Our staff will read it and answer at <strong className="break-all">{email}</strong>. Please
                keep the reference.{' '}
                {emailDelayed && 'Our automatic confirmation emails are delayed at the moment.'}
              </>
            )}
          </p>
          <dl className="mt-4 grid grid-cols-1 gap-3 rounded-editorial border border-border bg-surface p-4 text-sm sm:grid-cols-2">
            {rows.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-0.5 break-words font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </section>
  );
}
