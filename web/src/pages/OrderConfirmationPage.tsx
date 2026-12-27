import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { usePublishingStore } from '../store/usePublishingStore';
import { usePageSeo } from '../utils/seo';
import { ErrorState } from '../components/common/ErrorState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatMoment } from '../utils/dates';

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const orders = usePublishingStore((s) => s.orders);
  const order = orders.find((o) => o.id === id);

  usePageSeo({
    title: order
      ? `Order Confirmation ${order.id} (Demo) | Xilvora Ink`
      : 'Order Not Found | Xilvora Ink',
    description:
      'Client-side demonstration order confirmation and summary receipt.',
    canonicalPath: `/order-confirmation/${id ?? ''}`,
  });

  if (!order) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Demonstration Order Not Found"
          message="No matching client-side demonstration order exists in your local browser storage."
          homeTo="/books"
        />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-ink">
                Simulated Order Receipt (Frontend Demo Only)
              </span>
              <h1 className="mt-3 text-3xl font-bold text-ink">
                Order Confirmation
              </h1>
              <p className="mt-1 text-sm text-muted">
                Demonstration receipt <strong className="text-ink">{order.id}</strong>{' '}
                recorded locally on {formatMoment(order.placedAt)}.
                No payment or physical shipment was triggered.
              </p>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-4 rounded-card border border-border bg-surface p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted">Recipient</dt>
              <dd className="mt-0.5 font-bold text-ink">
                {order.customerName}
              </dd>
              <dd className="text-xs text-muted">{order.customerEmail}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">
                Simulated Payment Method
              </dt>
              <dd className="mt-0.5 font-medium text-ink">
                {order.paymentMethodLabel}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted">Billing Address</dt>
              <dd className="mt-0.5 text-ink">
                {order.billingAddress}, {order.city}, {order.postalCode},{' '}
                {order.country}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h2 className="mb-3 text-base font-bold text-ink">
              Purchased Items (Demo)
            </h2>
            <ul className="divide-y divide-border rounded-card border border-border">
              {order.items.map((item) => (
                <li
                  key={`${item.bookSlug}-${item.format}`}
                  className="flex items-center justify-between gap-4 p-4 text-sm"
                >
                  <div>
                    <p className="font-editorial font-medium text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted">
                      {item.format} · Qty {item.quantity} · ISBN {item.sampleIsbn}
                    </p>
                  </div>
                  <span className="font-bold text-ink">
                    ${(item.samplePriceUsd * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between rounded-card bg-surface px-5 py-4">
              <span className="text-sm font-bold text-ink">
                Total Simulated Amount
              </span>
              <span className="text-2xl font-bold text-ink">
                ${order.totalUsd.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/account"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View in Account Orders</span>
            </Link>
            <Link
              to="/books"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-ink px-6 text-sm font-bold text-ink hover:bg-surface"
            >
              <span>Continue Exploring Books</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default OrderConfirmationPage;
