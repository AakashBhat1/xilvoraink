import { zodResolver } from '@hookform/resolvers/zod';
import type { Account } from '@xilvoraink/contracts';
import { ArrowLeft, ArrowRight, Info, LoaderCircle } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from '../account/session';
import { describeError } from '../api/client';
import { FormError, SECONDARY_BUTTON } from '../components/account/fields';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { AddressFields } from '../components/shop/AddressFields';
import { CheckoutSteps } from '../components/shop/CheckoutSteps';
import { checkoutFormSchema, type CheckoutForm, type CheckoutValues } from '../components/shop/checkoutForm';
import { OrderLines } from '../components/shop/OrderLines';
import { OrderTotals } from '../components/shop/OrderTotals';
import { PaymentChoice } from '../components/shop/PaymentChoice';
import { useCartQuote } from '../shop/cart';
import { useCheckout } from '../shop/checkout';
import { usePageSeo } from '../utils/seo';

export function CheckoutPage() {
  const { account } = useAccount();
  usePageSeo({
    title: 'Checkout | Xilvora Ink',
    description: 'Enter your details and place your book order.',
    canonicalPath: '/checkout',
  });
  // The route needs a signed-in person. A different one starts with an empty form.
  return account ? <Checkout key={account.id} account={account} /> : null;
}

function Checkout({ account }: { account: Account }) {
  const navigate = useNavigate();
  const { items, promoCode, quote, error: quoteError, isCurrent, refetch } = useCartQuote();
  const onPlaced = useCallback(
    (orderNumber: string, changesIgnored: boolean) =>
      navigate(`/order-confirmation/${orderNumber}`, { replace: true, state: { changesIgnored } }),
    [navigate],
  );
  const { phase, problem, place } = useCheckout({ accountId: account.id, onPlaced });
  const { register, handleSubmit, formState } = useForm<CheckoutForm, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      name: account.name,
      email: account.email,
      institution: account.institution,
      street: '',
      city: '',
      country: '',
      postalCode: '',
      paymentPreference: 'purchase_order',
      termsAccepted: false,
    },
  });
  const { errors } = formState;

  // Loaded early, so losing the connection after ordering cannot hide the confirmation.
  useEffect(() => {
    void import('./OrderConfirmationPage').catch((error: unknown) =>
      console.warn('The confirmation page could not be loaded early', error),
    );
  }, []);

  if (items.length === 0 && phase === 'editing') {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="No items in your cart to check out"
          description="Add a monograph or eBook from the catalog first. Orders you have placed are in your account."
          actionLabel="Browse Books"
          actionTo="/books"
        />
      </div>
    );
  }

  const canOrder = isCurrent && quote !== undefined && quote.unavailable.length === 0 && !quote.promoRejected;
  const submit = handleSubmit(async ({ termsAccepted: _accepted, paymentPreference, ...address }) => {
    if (!canOrder) return;
    await place({ items, promoCode, expectedTotalCents: quote.totalCents, paymentPreference, address });
  });

  return (
    <PageTransition>
      <div className="bg-surface/60 py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-ink sm:text-4xl">Checkout</h1>
              <p className="mt-1 text-sm text-muted">Enter your details and place your order.</p>
            </div>
            <CheckoutSteps current={2} />
          </div>

          {phase === 'checking' ? (
            <div
              role="status"
              className="mb-8 flex items-start gap-3 rounded-card border border-ink bg-lime/20 p-4 text-sm text-ink"
            >
              <LoaderCircle className="mt-0.5 h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
              <p>
                <strong>We are checking your order.</strong> We did not get an answer, so we are asking
                again whether it was saved. Your cart is kept until we know. You do not need to do
                anything.
              </p>
            </div>
          ) : (
            <div className="mb-8 flex items-start gap-3 rounded-card border border-border bg-page p-4 text-sm text-ink shadow-ambient">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
              <p>
                <strong>No payment is taken on this website.</strong> We save your order and contact you
                about payment and delivery.
              </p>
            </div>
          )}

          <form noValidate onSubmit={(event) => void submit(event)}>
            <fieldset
              disabled={phase !== 'editing'}
              className="grid grid-cols-1 items-start gap-8 disabled:opacity-60 lg:grid-cols-12"
            >
              <div className="min-w-0 space-y-6 lg:col-span-8">
                <AddressFields register={register} errors={errors} />
                <PaymentChoice register={register} />
                <div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink">
                    <input
                      type="checkbox"
                      {...register('termsAccepted')}
                      aria-invalid={Boolean(errors.termsAccepted)}
                      aria-describedby={errors.termsAccepted ? 'co-terms-error' : undefined}
                      className="mt-0.5 h-4 w-4 accent-ink"
                    />
                    <span>
                      I want to place this order and accept the{' '}
                      <Link to="/policies/terms" className="font-bold underline decoration-lime decoration-2">
                        Terms of Use
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.termsAccepted && (
                    <p id="co-terms-error" className="mt-1.5 text-xs font-medium text-error">
                      {errors.termsAccepted.message}
                    </p>
                  )}
                </div>
              </div>

              <aside aria-label="Order summary" className="min-w-0 lg:sticky lg:top-28 lg:col-span-4">
                <div className="space-y-5 rounded-card border border-border bg-page p-6 shadow-ambient">
                  <h2 className="text-lg font-bold text-ink">Order Summary</h2>
                  {quote ? (
                    <div aria-busy={!isCurrent} className={isCurrent ? '' : 'opacity-50'}>
                      <OrderLines lines={quote.lines} currency={quote.currency} />
                      <div className="border-t border-border pt-4">
                        <OrderTotals totals={quote} promoCode={quote.promo?.code} />
                      </div>
                    </div>
                  ) : (
                    !quoteError && <p className="text-sm text-muted">Working out your total…</p>
                  )}
                  {quoteError && (
                    <div className="space-y-3">
                      <FormError message={describeError(quoteError)} />
                      <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON}>
                        Try again
                      </button>
                    </div>
                  )}
                  <FormError message={problem} />
                  {isCurrent && !canOrder && (
                    <p role="alert" className="text-sm text-error">
                      {quote?.promoRejected
                        ? 'Your promo code is no longer valid. '
                        : 'Something in your cart can no longer be ordered. '}
                      <Link to="/cart" className="font-bold underline">
                        Change your cart
                      </Link>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!canOrder}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover disabled:opacity-60"
                  >
                    <span>{phase === 'sending' ? 'Placing your order…' : 'Place Order'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <Link
                    to="/cart"
                    className="flex items-center justify-center gap-1.5 text-xs font-bold text-muted hover:text-ink"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back to Cart</span>
                  </Link>
                </div>
              </aside>
            </fieldset>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}

export default CheckoutPage;
