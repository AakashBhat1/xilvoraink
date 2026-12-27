import type { StaffOrder, StaffOrderSummary } from '@xilvoraink/contracts';
import { useState } from 'react';
import { useAccount } from '../../account/session';
import { describeError } from '../../api/client';
import { formatMoney } from '../../shop/money';
import { useStaffChange, useStaffOrder } from '../../staff/inbox';
import { formatMoment } from '../../utils/dates';
import { FormError, SECONDARY_BUTTON } from '../account/fields';
import { OrderDetails } from '../shop/OrderDetails';
import { OrderStatusBadge } from '../shop/OrderStatusBadge';
import { HandledButton } from './HandledButton';

export function StaffOrderCard({ order }: { order: StaffOrderSummary }) {
  const [open, setOpen] = useState(false);
  const { number } = order;
  return (
    <article className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted">
            {number} · {formatMoment(order.placedAt)}
          </p>
          <h3 className="mt-1 break-words text-base font-bold text-ink">
            {order.customerName} · {formatMoney(order.totalCents, order.currency)}
          </h3>
          <p className="mt-0.5 break-all text-sm text-charcoal">
            {order.itemCount} {order.itemCount === 1 ? 'book' : 'books'} · {order.customerEmail}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={SECONDARY_BUTTON}
        >
          {open ? 'Hide details' : 'Show details'}
        </button>
        <HandledButton path={`/staff/orders/${number}`} label={number} handled={order.handledAt !== null} />
      </div>
      {open && <LoadedOrder number={number} />}
    </article>
  );
}

function LoadedOrder({ number }: { number: string }) {
  const { data: order, error } = useStaffOrder(number);
  if (!order) {
    return error ? (
      <FormError message={describeError(error)} />
    ) : (
      <p className="text-sm text-muted">Loading…</p>
    );
  }
  return (
    <div className="space-y-4 border-t border-border pt-4">
      <p className="text-sm text-charcoal">
        Ordered with the account <strong className="break-all">{order.accountEmail}</strong>.
      </p>
      <OrderDetails order={order} />
      {order.status !== 'cancelled' && <CancelOrder order={order} />}
    </div>
  );
}

/** Asks once more, because the customer is told by email and it cannot be undone. */
function CancelOrder({ order }: { order: StaffOrder }) {
  const [asking, setAsking] = useState(false);
  const change = useStaffChange();
  const { emailDelayed, demo } = useAccount();
  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="text-sm font-semibold text-error underline"
      >
        Cancel this order
      </button>
    );
  }
  return (
    <div role="group" aria-label="Cancel this order" className="space-y-3 rounded-card border border-error/40 p-4">
      <p className="text-sm text-ink">
        Cancel {order.number}? This cannot be undone.{' '}
        {demo && 'On the real site, the customer gets an email.'}
        {!demo && emailDelayed && 'Emails are delayed at the moment, so please tell the customer yourself.'}
        {!demo && !emailDelayed && 'The customer gets an email.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={change.isPending}
          onClick={() =>
            change.mutate({
              method: 'POST',
              path: `/staff/orders/${order.number}/cancel`,
              done: `${order.number} was cancelled`,
            })
          }
          className="inline-flex min-h-[42px] items-center rounded-full bg-ink px-5 text-sm font-bold text-page disabled:opacity-60"
        >
          Yes, cancel the order
        </button>
        <button type="button" onClick={() => setAsking(false)} className={SECONDARY_BUTTON}>
          Keep the order
        </button>
      </div>
    </div>
  );
}
