import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  Info,
} from 'lucide-react';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { useAccount } from '../account/session';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Enter recipient full name.'),
  customerEmail: z.string().email('Enter a valid email address.'),
  institution: z.string().optional(),
  billingAddress: z.string().min(5, 'Enter street billing address.'),
  city: z.string().min(2, 'Enter city.'),
  country: z.string().min(2, 'Enter country.'),
  postalCode: z.string().min(3, 'Enter postal code.'),
  termsAccepted: z.boolean().refine((v) => v === true, {
    message: 'Please confirm that you understand this is a simulated checkout.',
  }),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  usePageSeo({
    title: 'Simulated Checkout (Demo Only) | Xilvora Ink',
    description:
      'Client-side simulated checkout workflow for academic book demonstration orders. No real payment details are collected.',
    canonicalPath: '/checkout',
  });

  const navigate = useNavigate();
  const { showToast } = useToast();
  const demoCart = usePublishingStore((s) => s.demoCart);
  const promoCode = usePublishingStore((s) => s.promoCode);
  const { account } = useAccount();
  const placeDemoOrder = usePublishingStore((s) => s.placeDemoOrder);

  const [paymentMethod, setPaymentMethod] = useState<
    'Institutional Purchase Order (Demo)' | 'Simulated Academic Grant Voucher' | 'Demo Card Token (No Card Input)'
  >('Institutional Purchase Order (Demo)');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: account?.name ?? '',
      customerEmail: account?.email ?? '',
      institution: account?.institution ?? '',
      billingAddress: '',
      city: '',
      country: '',
      postalCode: '',
    },
  });

  // Loaded early, so losing the connection after ordering cannot hide the confirmation.
  useEffect(() => {
    void import('./OrderConfirmationPage').catch((error: unknown) =>
      console.warn('The confirmation page could not be loaded early', error),
    );
  }, []);

  if (demoCart.length === 0) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="No items in your cart to check out"
          description="Add a monograph or eBook from the catalog before proceeding to simulated checkout."
          actionLabel="Browse Books"
          actionTo="/books"
        />
      </div>
    );
  }

  const subtotal = demoCart.reduce(
    (sum, item) => sum + item.samplePriceUsd * item.quantity,
    0,
  );
  const discountRate =
    promoCode === 'SCHOLAR15' ? 0.15 : promoCode === 'LIBRARY20' ? 0.2 : 0;
  const discountUsd = Number((subtotal * discountRate).toFixed(2));
  const totalUsd = Math.max(0, subtotal - discountUsd);

  const onSubmit = (values: CheckoutFormValues) => {
    const order = placeDemoOrder({
      customerName: values.customerName,
      customerEmail: values.customerEmail,
      institution: values.institution,
      billingAddress: values.billingAddress,
      city: values.city,
      country: values.country,
      postalCode: values.postalCode,
      paymentMethodLabel: paymentMethod,
      promoCodeApplied: promoCode || undefined,
      subtotalUsd: subtotal,
      discountUsd,
      shippingUsd: 0,
      totalUsd,
      items: demoCart,
    });

    showToast({
      title: 'Simulated Order Placed',
      message: `Demonstration receipt ${order.id} generated locally.`,
      variant: 'success',
    });
    navigate(`/order-confirmation/${order.id}`);
  };

  return (
    <PageTransition>
      <div className="bg-surface/60 py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-ink sm:text-4xl">
                Simulated Checkout
              </h1>
              <p className="mt-1 text-sm text-muted">
                Complete billing details and simulated payment selection.
              </p>
            </div>

            <nav
              aria-label="Checkout progress"
              className="inline-flex items-center self-start rounded-full border border-border bg-page p-1.5 shadow-ambient sm:self-auto"
            >
              <Link
                to="/cart"
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface text-olive">
                  <Check className="h-3 w-3" />
                </span>
                <span>1. Cart</span>
              </Link>
              <ChevronRight className="mx-1 h-4 w-4 text-muted" aria-hidden="true" />
              <div className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                  2–3
                </span>
                <span>Details &amp; Payment</span>
              </div>
            </nav>
          </div>

          <div className="mb-8 flex items-start gap-3 rounded-card border border-border bg-page p-4 text-sm text-ink shadow-ambient">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
            <p>
              <strong>Simulated Payment Notice:</strong> No real payment processor
              is connected and no real credit card numbers are collected. Submitting
              this form creates a demonstration order in your browser{' '}
              <code>localStorage</code>.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
          >
            {/* Left Form (8 cols) */}
            <div className="space-y-6 lg:col-span-8">
              <section className="rounded-card border border-border bg-page p-6 shadow-ambient">
                <h2 className="mb-5 text-lg font-bold text-ink">
                  2. Customer &amp; Billing Information
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      Full Name *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      {...register('customerName')}
                      className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-error">
                        {errors.customerName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-email"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      Email Address *
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      {...register('customerEmail')}
                      className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    {errors.customerEmail && (
                      <p className="mt-1 text-xs text-error">
                        {errors.customerEmail.message}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="co-inst"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      Institution / Department (Optional)
                    </label>
                    <input
                      id="co-inst"
                      type="text"
                      {...register('institution')}
                      className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="co-addr"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      Billing Address *
                    </label>
                    <input
                      id="co-addr"
                      type="text"
                      {...register('billingAddress')}
                      placeholder="120 University Crescent"
                      className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    {errors.billingAddress && (
                      <p className="mt-1 text-xs text-error">
                        {errors.billingAddress.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-city"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      City *
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      {...register('city')}
                      className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-error">
                        {errors.city.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="co-country"
                        className="mb-1.5 block text-xs font-bold text-ink"
                      >
                        Country *
                      </label>
                      <input
                        id="co-country"
                        type="text"
                        {...register('country')}
                        className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                      />
                      {errors.country && (
                        <p className="mt-1 text-xs text-error">
                          {errors.country.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="co-postal"
                        className="mb-1.5 block text-xs font-bold text-ink"
                      >
                        Postal Code *
                      </label>
                      <input
                        id="co-postal"
                        type="text"
                        {...register('postalCode')}
                        className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                      />
                      {errors.postalCode && (
                        <p className="mt-1 text-xs text-error">
                          {errors.postalCode.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-card border border-border bg-page p-6 shadow-ambient">
                <h2 className="mb-4 text-lg font-bold text-ink">
                  3. Simulated Payment Method
                </h2>
                <div className="space-y-3">
                  {(
                    [
                      {
                        label: 'Institutional Purchase Order (Demo)',
                        desc: 'Simulate university library PO invoicing without card collection.',
                        icon: Building2,
                      },
                      {
                        label: 'Simulated Academic Grant Voucher',
                        desc: 'Test grant-funded acquisition flow locally.',
                        icon: CreditCard,
                      },
                      {
                        label: 'Demo Card Token (No Card Input)',
                        desc: 'Generates an instant simulated authorization receipt.',
                        icon: CreditCard,
                      },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.label}
                      className={`flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors ${
                        paymentMethod === opt.label
                          ? 'border-ink bg-lime/20'
                          : 'border-border bg-surface hover:border-ink'
                      }`}
                    >
                      <input
                        type="radio"
                        name="demo-payment"
                        checked={paymentMethod === opt.label}
                        onChange={() => setPaymentMethod(opt.label)}
                        className="mt-1 accent-ink"
                      />
                      <div>
                        <p className="text-sm font-bold text-ink">{opt.label}</p>
                        <p className="text-xs text-muted">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs text-ink">
                  <input
                    type="checkbox"
                    {...register('termsAccepted')}
                    className="mt-0.5 h-4 w-4 accent-ink"
                  />
                  <span>
                    I acknowledge that this checkout is a non-transactional
                    frontend demonstration subject to Xilvora Ink&apos;s{' '}
                    <Link
                      to="/policies/terms"
                      className="font-bold underline decoration-lime decoration-2"
                    >
                      Terms of Use
                    </Link>
                    .
                  </span>
                </label>
                {errors.termsAccepted && (
                  <p className="mt-1.5 text-xs font-medium text-error">
                    {errors.termsAccepted.message}
                  </p>
                )}
              </section>
            </div>

            {/* Right Summary (4 cols) */}
            <aside className="lg:sticky lg:top-28 lg:col-span-4">
              <div className="space-y-5 rounded-card border border-border bg-page p-6 shadow-ambient">
                <h2 className="text-lg font-bold text-ink">Order Summary</h2>
                <ul className="divide-y divide-border text-xs">
                  {demoCart.map((item) => (
                    <li
                      key={`${item.bookSlug}-${item.format}`}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="font-bold text-ink">{item.title}</p>
                        <p className="text-muted">
                          {item.format} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold text-ink">
                        ${(item.samplePriceUsd * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-medium text-ink">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  {discountUsd > 0 && (
                    <div className="flex justify-between text-olive">
                      <span>Discount ({promoCode})</span>
                      <span>-${discountUsd.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-ink">
                    <span>Total (Demo)</span>
                    <span>${totalUsd.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isSubmitSuccessful}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover disabled:opacity-60"
                >
                  <span>Complete Simulated Order</span>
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
          </form>
        </div>
      </div>
    </PageTransition>
  );
}

export default CheckoutPage;
