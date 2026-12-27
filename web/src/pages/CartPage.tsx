import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { BookCoverSvg } from '../components/common/EditorialMedia';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';

export function CartPage() {
  const [allBooks] = useCatalogues('books');
  usePageSeo({
    title: 'Your Acquisition Cart (Demo) | Xilvora Ink',
    description:
      'Review selected academic monographs and digital editions in the Xilvora Ink client-side demonstration cart.',
    canonicalPath: '/cart',
  });

  const { showToast } = useToast();
  const demoCart = usePublishingStore((s) => s.demoCart);
  const promoCode = usePublishingStore((s) => s.promoCode);
  const addToCart = usePublishingStore((s) => s.addToCart);
  const updateCartQty = usePublishingStore((s) => s.updateCartQty);
  const changeCartFormat = usePublishingStore((s) => s.changeCartFormat);
  const removeFromCart = usePublishingStore((s) => s.removeFromCart);
  const applyPromoCode = usePublishingStore((s) => s.applyPromoCode);

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string>('');

  const itemCount = demoCart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = demoCart.reduce(
    (sum, item) => sum + item.samplePriceUsd * item.quantity,
    0,
  );
  const discountRate =
    promoCode === 'SCHOLAR15' ? 0.15 : promoCode === 'LIBRARY20' ? 0.2 : 0;
  const discountUsd = Number((subtotal * discountRate).toFixed(2));
  const totalUsd = Math.max(0, subtotal - discountUsd);

  const handleApplyPromo = () => {
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res.message);
    showToast({
      title: res.valid ? 'Promo Code Applied' : 'Promo Notice',
      message: res.message,
      variant: res.valid ? 'success' : 'info',
    });
  };

  const handleSeedDemoItems = () => {
    allBooks.slice(0, 2).forEach((book) => {
      const fmt = book.formats[0];
      if (!fmt) return;
      addToCart({
        bookSlug: book.slug,
        title: book.title,
        authorsLabel: book.authors.map((a) => a.name).join(', '),
        sampleIsbn: fmt.sampleIsbn,
        format: fmt.format,
        samplePriceUsd: fmt.samplePriceUsd,
        quantity: 1,
      });
    });
  };

  return (
    <PageTransition>
      <div className="bg-surface/60 py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          {/* Header + 3-Step Pill Progress Bar (Stitch cart_and_checkout_1) */}
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-ink sm:text-4xl">
                Your Cart
              </h1>
              <p className="mt-1 text-sm text-muted">
                Review your selected monographs and digital editions (frontend
                demonstration only).
              </p>
            </div>

            <nav
              aria-label="Checkout progress"
              className="inline-flex items-center self-start rounded-full border border-border bg-page p-1.5 shadow-ambient sm:self-auto"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                  1
                </span>
                <span>1. Cart</span>
              </div>
              <ChevronRight className="mx-1 h-4 w-4 text-muted" aria-hidden="true" />
              <Link
                to={demoCart.length > 0 ? '/checkout' : '/cart'}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface text-[11px] text-muted">
                  2
                </span>
                <span>2. Details</span>
              </Link>
              <ChevronRight className="mx-1 h-4 w-4 text-muted" aria-hidden="true" />
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-muted">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface text-[11px] text-muted">
                  3
                </span>
                <span>3. Payment</span>
              </div>
            </nav>
          </div>

          {demoCart.length === 0 ? (
            <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
              <EmptyState
                title="Your demonstration cart is empty"
                description="Browse our Books & Monographs catalog to add print or digital editions, or populate sample monographs below."
                actionLabel="Browse Books Catalog"
                actionTo="/books"
              />
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleSeedDemoItems}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-ink px-6 text-xs font-bold text-ink hover:bg-surface"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>Load 2 Sample Books into Cart (Demo)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left Column: Line Items (8 cols) */}
              <section className="space-y-4 lg:col-span-8">
                {demoCart.map((item) => {
                  const book = allBooks.find((b) => b.slug === item.bookSlug);
                  const formats = book?.formats ?? [];

                  return (
                    <article
                      key={`${item.bookSlug}-${item.format}`}
                      className="flex flex-col gap-5 rounded-card border border-border bg-page p-5 shadow-ambient sm:flex-row"
                    >
                      <Link
                        to={`/books/${item.bookSlug}`}
                        className="h-40 w-28 shrink-0 overflow-hidden rounded-cover border border-border"
                      >
                        <BookCoverSvg
                          title={item.title}
                          bookType={book?.bookType ?? 'Monograph'}
                          tone={book?.coverTone ?? 'navy'}
                          className="h-full w-full"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <span className="mb-1.5 inline-block rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-olive">
                              {book?.bookType ?? 'Monograph'}
                            </span>
                            <h2 className="font-editorial text-xl font-medium text-ink">
                              <Link
                                to={`/books/${item.bookSlug}`}
                                className="hover:underline decoration-lime decoration-2"
                              >
                                {item.title}
                              </Link>
                            </h2>
                            <p className="mt-1 text-xs text-muted">
                              {item.authorsLabel} · Sample ISBN {item.sampleIsbn}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-lg font-bold text-ink">
                              ${(item.samplePriceUsd * item.quantity).toFixed(2)}
                            </p>
                            <p className="text-[11px] text-muted">
                              Sample Demo Price
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3">
                          <div className="flex flex-wrap items-center gap-3">
                            {/* Format Switcher Pill */}
                            {formats.length > 0 && (
                              <div className="inline-flex flex-wrap items-center rounded-full border border-border bg-surface p-1">
                                {formats.map((fmt) => {
                                  const active = fmt.format === item.format;
                                  return (
                                    <button
                                      key={fmt.format}
                                      type="button"
                                      onClick={() =>
                                        changeCartFormat(
                                          item.bookSlug,
                                          item.format,
                                          fmt.format,
                                          fmt.samplePriceUsd,
                                          fmt.sampleIsbn,
                                        )
                                      }
                                      className={`rounded-full px-3 py-1 text-xs transition-colors ${
                                        active
                                          ? 'bg-lime font-bold text-ink'
                                          : 'text-muted hover:text-ink'
                                      }`}
                                    >
                                      {fmt.format.replace(' (PDF/ePub)', '')}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Quantity Pill Stepper */}
                            <div className="inline-flex items-center rounded-full border border-border bg-page px-1 py-0.5">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateCartQty(
                                    item.bookSlug,
                                    item.format,
                                    item.quantity - 1,
                                  )
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-surface"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-ink">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                  updateCartQty(
                                    item.bookSlug,
                                    item.format,
                                    item.quantity + 1,
                                  )
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-surface"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.bookSlug, item.format)
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-error"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}

                <div className="pt-2">
                  <Link
                    to="/books"
                    className="inline-flex items-center gap-2 text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                  >
                    <span>← Continue browsing books</span>
                  </Link>
                </div>
              </section>

              {/* Right Column: Sticky Order Summary (4 cols) */}
              <aside className="lg:sticky lg:top-28 lg:col-span-4">
                <div className="space-y-6 rounded-card border border-border bg-page p-6 shadow-ambient">
                  <h2 className="text-lg font-bold text-ink">
                    Order Summary (Demo)
                  </h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted">
                        Subtotal ({itemCount} items)
                      </span>
                      <span className="font-bold text-ink">
                        ${subtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Simulated Shipping</span>
                      <span className="font-medium text-olive">Free</span>
                    </div>
                    {discountUsd > 0 && (
                      <div className="flex items-center justify-between text-olive">
                        <span>Promo ({promoCode})</span>
                        <span className="font-bold">
                          -${discountUsd.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Estimated Tax (Demo)</span>
                      <span className="font-medium text-ink">$0.00</span>
                    </div>
                  </div>

                  {/* Promo Code Pill */}
                  <div className="border-t border-border pt-4">
                    <label
                      htmlFor="promo-input"
                      className="mb-2 block text-xs font-medium text-muted"
                    >
                      Promo or Institutional Code (Try SCHOLAR15)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="promo-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Try SCHOLAR15"
                        className="min-h-[42px] flex-1 rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="min-h-[42px] rounded-full border border-ink px-5 text-xs font-bold text-ink hover:bg-surface"
                      >
                        Apply
                      </button>
                    </div>
                    {promoFeedback && (
                      <p className="mt-2 text-xs text-muted">{promoFeedback}</p>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border pt-4">
                    <span className="text-base font-bold text-ink">Total</span>
                    <span className="text-2xl font-bold text-ink">
                      ${totalUsd.toFixed(2)}
                    </span>
                  </div>

                  <Link
                    to="/checkout"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-lime px-7 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div className="space-y-2.5 border-t border-border pt-4 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-olive" aria-hidden="true" />
                      <span>Simulated client-side checkout (no live billing)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                      <span>DRM-free demo formats &amp; instant receipt</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

export default CartPage;
