import type { OrderStatus } from '@xilvoraink/contracts';
import { ORDER_STATUS_LABELS } from '../../shop/orders';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${
        status === 'cancelled' ? 'border-error/40 bg-red-50 text-error' : 'border-border bg-page text-ink'
      }`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
