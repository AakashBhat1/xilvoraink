import type { Book, OrderLine } from '@xilvoraink/contracts';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatMoney } from '../../shop/money';
import { usePublishingStore } from '../../store/usePublishingStore';
import type { CartItem } from '../../types/search';
import { BookCoverSvg } from '../common/EditorialMedia';

interface CartLineProps {
  item: CartItem;
  book: Book | undefined;
  /** The current price from the server; absent until it is known. */
  priced: OrderLine | undefined;
  unavailable: boolean;
}

export function CartLine({ item, book, priced, unavailable }: CartLineProps) {
  const updateCartQty = usePublishingStore((s) => s.updateCartQty);
  const changeCartFormat = usePublishingStore((s) => s.changeCartFormat);
  const removeFromCart = usePublishingStore((s) => s.removeFromCart);
  const setQuantity = (quantity: number) => updateCartQty(item.bookSlug, item.format, quantity);

  return (
    <article className="flex flex-col gap-5 rounded-card border border-border bg-page p-5 shadow-ambient sm:flex-row">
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
              <Link to={`/books/${item.bookSlug}`} className="decoration-lime decoration-2 hover:underline">
                {item.title}
              </Link>
            </h2>
            <p className="mt-1 text-xs text-muted">
              {item.authorsLabel} · ISBN {priced?.isbn ?? item.sampleIsbn}
            </p>
            {unavailable && (
              <p className="mt-2 text-xs font-medium text-error">
                This edition can no longer be ordered. Remove it or choose another format.
              </p>
            )}
          </div>
          {priced && (
            <div className="shrink-0 text-right">
              <p className="text-lg font-bold text-ink">{formatMoney(priced.lineTotalCents)}</p>
              <p className="text-[11px] text-muted">{formatMoney(priced.unitPriceCents)} each</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-3">
            {book && book.formats.length > 0 && (
              <div
                role="group"
                aria-label={`Format of ${item.title}`}
                className="inline-flex flex-wrap items-center rounded-full border border-border bg-surface p-1"
              >
                {book.formats.map((format) => {
                  const active = format.format === item.format;
                  return (
                    <button
                      key={format.format}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        changeCartFormat(
                          item.bookSlug,
                          item.format,
                          format.format,
                          format.samplePriceUsd,
                          format.sampleIsbn,
                        )
                      }
                      className={`rounded-full px-3 py-1 text-xs transition-colors ${
                        active ? 'bg-lime font-bold text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {format.format.replace(' (PDF/ePub)', '')}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="inline-flex items-center rounded-full border border-border bg-page px-1 py-0.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity(item.quantity - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-surface"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="w-8 text-center text-xs font-bold text-ink">{item.quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity(item.quantity + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => removeFromCart(item.bookSlug, item.format)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-error"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
