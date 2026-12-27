import { ArrowRight, CheckCircle2, FileText, XCircle } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import type { Order } from '@xilvoraink/contracts';
import { useAccount } from '../account/session';
import { describeError } from '../api/client';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../components/account/fields';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { OrderDetails } from '../components/shop/OrderDetails';
import { OrderStatusBadge } from '../components/shop/OrderStatusBadge';
import { useMyOrder } from '../shop/orders';
import { formatMoment } from '../utils/dates';
import { usePageSeo } from '../utils/seo';

const HEADINGS: Record<Order['status'], string> = {
  awaiting_payment: 'We Received Your Order',
  no_payment_due: 'We Received Your Order',
  cancelled: 'This Order Was Cancelled',
};

function nextStep({ status, address }: Order): string {
  if (status === 'cancelled') return 'You do not need to pay for it.';
  return status === 'awaiting_payment'
    ? `Nothing has been charged. We will contact you at ${address.email} about payment and delivery.`
    : `There is nothing to pay. We will contact you at ${address.email} about delivery.`;
}

export function OrderConfirmationPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { account, emailDelayed, demo } = useAccount();
  const { state } = useLocation() as { state: { changesIgnored?: boolean } | null };
  const { data: order, error, refetch } = useMyOrder(id);

  usePageSeo({
    title: `Order ${id} | Xilvora Ink`,
    description: 'Your Xilvora Ink order.',
    canonicalPath: `/order-confirmation/${id}`,
  });

  if (order === undefined) {
    return error ? (
      <ErrorState
        title="We could not load your order"
        message={`${describeError(error)} Orders you placed are safe in your account.`}
        onRetry={() => void refetch()}
      />
    ) : (
      <LoadingSkeleton variant="page" />
    );
  }
  if (order === null) {
    return (
      <ErrorState
        title="Order Not Found"
        message="There is no order with this number in your account. Check the number, or sign in with the account you ordered with."
        homeTo="/account"
      />
    );
  }

  const cancelled = order.status === 'cancelled';
  const Icon = cancelled ? XCircle : CheckCircle2;
  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-card border border-border bg-page p-6 shadow-ambient sm:p-8">
          <div className="mb-8 flex items-start gap-4">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${cancelled ? 'bg-red-50 text-error' : 'bg-lime text-ink'}`}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <OrderStatusBadge status={order.status} />
              <h1 className="mt-3 text-3xl font-bold text-ink">{HEADINGS[order.status]}</h1>
              <p className="mt-2 text-sm text-muted">
                Order <strong className="text-ink">{order.number}</strong>, placed on{' '}
                {formatMoment(order.placedAt)}.
              </p>
              <p className="mt-2 text-sm text-ink">
                {demo
                  ? 'This is a demo order: nothing will be sent or charged. Choose “Try as staff” to see it in the staff inbox.'
                  : nextStep(order)}
              </p>
              {state?.changesIgnored && (
                <p role="alert" className="mt-3 rounded-card border border-ink bg-lime/20 p-3 text-sm text-ink">
                  This order had already been saved, so your later changes are not in it. Check it
                  below, and <Link to="/contact" className="font-bold underline">write to us</Link> if
                  something should be different.
                </p>
              )}
              {!demo && !cancelled && account && (
                <p className="mt-2 text-sm text-muted">
                  {emailDelayed
                    ? 'You can always find this order in your account. Our confirmation emails are delayed at the moment.'
                    : `A confirmation email goes to ${account.email}.`}
                </p>
              )}
            </div>
          </div>

          <OrderDetails order={order} />

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/account#orders" className={`${PRIMARY_BUTTON} gap-2`}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View All Your Orders</span>
            </Link>
            <Link to="/books" className={SECONDARY_BUTTON}>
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
