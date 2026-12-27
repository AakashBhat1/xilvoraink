import type { Order } from '@xilvoraink/contracts';
import { PAYMENT_PREFERENCE_LABELS } from '../../shop/orders';
import { OrderLines } from './OrderLines';
import { OrderTotals } from './OrderTotals';

/** Everything saved with an order. Shown to its owner and to staff. */
export function OrderDetails({ order }: { order: Order }) {
  const { address } = order;
  const place = [address.street, address.city, address.postalCode, address.country].filter(Boolean);
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-1 gap-4 rounded-card border border-border bg-surface p-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted">Ordered by</dt>
          <dd className="mt-0.5 font-bold text-ink">{address.name}</dd>
          <dd className="break-all text-xs text-muted">{address.email}</dd>
          {address.institution && <dd className="text-xs text-muted">{address.institution}</dd>}
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Plans to pay by</dt>
          <dd className="mt-0.5 font-medium text-ink">
            {PAYMENT_PREFERENCE_LABELS[order.paymentPreference]}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium text-muted">Address</dt>
          <dd className="mt-0.5 text-ink">{place.join(', ')}</dd>
        </div>
      </dl>
      <div className="rounded-card border border-border px-5 pb-5 pt-2">
        <OrderLines lines={order.lines} currency={order.currency} />
        <div className="border-t border-border pt-4">
          <OrderTotals totals={order} promoCode={order.promoCode} />
        </div>
      </div>
    </div>
  );
}
