import type { Subscriber } from '@xilvoraink/contracts';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useStaffChange } from '../../staff/inbox';
import { formatMoment } from '../../utils/dates';
import { SECONDARY_BUTTON } from '../account/fields';

export function SubscriberRow({ subscriber }: { subscriber: Subscriber }) {
  const { id, email, subject, confirmedAt } = subscriber;
  const [asking, setAsking] = useState(false);
  const change = useStaffChange();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="break-all text-sm font-bold text-ink">{email}</p>
        <p className="text-xs text-muted">
          {subject ?? 'All disciplines'} · confirmed {formatMoment(confirmedAt)}
        </p>
      </div>
      {asking ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={change.isPending}
            onClick={() =>
              change.mutate({ method: 'DELETE', path: `/staff/subscribers/${id}`, done: `${email} was removed` })
            }
            className="inline-flex min-h-[42px] items-center rounded-full bg-ink px-5 text-sm font-bold text-page disabled:opacity-60"
          >
            Yes, remove
          </button>
          <button type="button" onClick={() => setAsking(false)} className={SECONDARY_BUTTON}>
            Keep
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-label={`Remove ${email}`}
          onClick={() => setAsking(true)}
          className={SECONDARY_BUTTON}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Remove</span>
        </button>
      )}
    </div>
  );
}
