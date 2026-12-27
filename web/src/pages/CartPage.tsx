import { ArrowRight, Lock, ShieldCheck, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalogues } from '../api/catalogue';
import { describeError } from '../api/client';
import { SECONDARY_BUTTON } from '../components/account/fields';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { CartLine } from '../components/shop/CartLine';
import { CheckoutSteps } from '../components/shop/CheckoutSteps';
import { OrderTotals } from '../components/shop/OrderTotals';
import { PromoCodeForm } from '../components/shop/PromoCodeForm';
import { cartItemFor, useCartQuote } from '../shop/cart';
import { usePublishingStore } from '../store/usePublishingStore';
import type { CartItem } from '../types/search';
import { usePageSeo } from '../utils/seo';

export function CartPage() {
  const [allBooks] = useCatalogues('books');
  const cart = usePublishingStore((s) => s.cart);
  const addToCart = usePublishingStore((s) => s.addToCart);
  const { items, quote, error, isCurrent, refetch } = useCartQuote();

  usePageSeo({
    title: 'Your Cart | Xilvora Ink',
    description: 'Review the books in your cart before you order.',
    canonicalPath: '/cart',
  });

  const sameBook = (item: CartItem) => (line: { bookSlug: string; format: string }) =>
    line.bookSlug === item.bookSlug && line.format === item.format;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addSuggestions = () => {
    allBooks.slice(0, 2).forEach((book) => {
      const [format] = book.formats;
      if (format) addToCart(cartItemFor(book, format));
    });
  };

  return (
    <PageTransition>
      <div className="bg-surface/60 py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-ink sm:text-4xl">Your Cart</h1>
              <p className="mt-1 text-sm text-muted">
                Review your selected monographs and digital editions.
              </p>
            </div>
            <CheckoutSteps current={1} canContinue={cart.length > 0} />
          </div>

          {cart.length === 0 ? (
            <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
              <EmptyState
                title="Your cart is empty"
                description="Browse our Books & Monographs catalog to add print or digital editions, or start with two suggestions."
                actionLabel="Browse Books Catalog"
                actionTo="/books"
              />
              <div className="mt-4 flex justify-center">
                <button type="button" onClick={addSuggestions} className={SECONDARY_BUTTON}>
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>Add 2 suggested books</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <section aria-label="Books in your cart" className="space-y-4 lg:col-span-8">
                {cart.map((item) => (
                  <CartLine
                    key={`${item.bookSlug}-${item.format}`}
                    item={item}
                    book={allBooks.find((book) => book.slug === item.bookSlug)}
                    priced={quote?.lines.find(
                      (line) => sameBook(item)(line) && line.quantity === item.quantity,
                    )}
                    unavailable={quote?.unavailable.some(sameBook(item)) ?? false}
                  />
                ))}
                <div className="pt-2">
                  <Link
                    to="/books"
                    className="inline-flex items-center gap-2 text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                  >
                    <span>← Continue browsing books</span>
                  </Link>
                </div>
              </section>

              <aside aria-label="Order summary" className="lg:sticky lg:top-28 lg:col-span-4">
                <div className="space-y-6 rounded-card border border-border bg-page p-6 shadow-ambient">
                  <h2 className="text-lg font-bold text-ink">
                    Order Summary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </h2>

                  {quote ? (
                    <div aria-busy={!isCurrent} className={isCurrent ? '' : 'opacity-50'}>
                      <OrderTotals totals={quote} promoCode={quote.promo?.code} />
                      {quote.promoRejected && (
                        <p className="mt-2 text-xs font-medium text-error">
                          Your promo code is no longer valid, so it gives no discount.
                        </p>
                      )}
                    </div>
                  ) : (
                    !error && <p className="text-sm text-muted">Working out your total…</p>
                  )}
                  {error && (
                    <div role="alert" className="space-y-3 text-sm text-error">
                      <p>{describeError(error)}</p>
                      <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON}>
                        Try again
                      </button>
                    </div>
                  )}

                  <PromoCodeForm items={items} />

                  <Link
                    to="/checkout"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-lime px-7 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div className="space-y-2.5 border-t border-border pt-4 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                      <span>Nothing is charged when you order</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                      <span>We contact you about payment and delivery</span>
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
