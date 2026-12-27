import { INBOX_PAGE_SIZE } from '@xilvoraink/contracts';
import { Package } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { describeError } from '../../api/client';
import { formatMoney } from '../../shop/money';
import { useMyOrders } from '../../shop/orders';
import { formatMoment } from '../../utils/dates';
import { Pagination } from '../common/Pagination';
import { OrderStatusBadge } from '../shop/OrderStatusBadge';
import { FormError, SECONDARY_BUTTON } from './fields';

export function OrderHistory() {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useMyOrders(page);
  const total = data?.meta?.total ?? 0;

  return (
    <section id="orders" aria-labelledby="orders-heading" className="rounded-card border border-border bg-page p-6">
      <h2 id="orders-heading" className="flex items-center gap-2 text-lg font-bold text-ink">
        <Package className="h-5 w-5" aria-hidden="true" />
        <span>Your Orders{data ? ` (${String(total)})` : ''}</span>
      </h2>
      {error && !data && (
        <div className="mt-4 space-y-3">
          <FormError message={`Your orders could not be loaded. ${describeError(error)}`} />
          <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON}>
            Try again
          </button>
        </div>
      )}
      {!error && !data && <p className="mt-4 text-sm text-muted">Loading your orders…</p>}
      {data && total === 0 && (
        <p className="mt-4 rounded-card bg-surface p-4 text-sm text-muted">
          You have not ordered anything yet. Browse our{' '}
          <Link to="/books" className="font-semibold text-ink underline">
            Books Catalog
          </Link>
          .
        </p>
      )}
      {data && total > 0 && (
        <>
          <ul className="mt-4 space-y-3">
            {data.data.map((order) => (
              <li
                key={order.number}
                className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-4"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-ink">{order.number}</p>
                  <p className="text-xs text-muted">
                    {formatMoment(order.placedAt)} · {order.itemCount}{' '}
                    {order.itemCount === 1 ? 'book' : 'books'} · {formatMoney(order.totalCents, order.currency)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <Link
                    to={`/order-confirmation/${order.number}`}
                    aria-label={`View order ${order.number}`}
                    className="inline-flex min-h-[38px] items-center rounded-full bg-lime px-4 py-1 text-xs font-semibold text-ink hover:bg-lime-hover"
                  >
                    View →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          {total > INBOX_PAGE_SIZE && (
            <Pagination
              className="mt-4"
              currentPage={page}
              totalPages={Math.ceil(total / INBOX_PAGE_SIZE)}
              totalItems={total}
              pageSize={INBOX_PAGE_SIZE}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </section>
  );
}
