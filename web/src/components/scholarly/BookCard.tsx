import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Download, Quote, ShoppingCart } from 'lucide-react';
import type { Book } from '../../types/publishing';
import type { CitationInput } from '../../types/search';
import { useLibrary } from '../../context/LibraryContext';
import { usePublishingStore } from '../../store/usePublishingStore';
import { useToast } from '../../context/ToastContext';
import { BookCoverSvg } from '../common/EditorialMedia';
import { Modal } from '../common/Modal';
import { CitationBlock } from './CitationBlock';

export interface BookCardProps {
  book: Book;
  layout?: 'grid' | 'row';
}

export function BookCard({ book, layout = 'grid' }: BookCardProps) {
  const addToCart = usePublishingStore((s) => s.addToCart);
  const { isSaved: isItemSaved, toggleSaved } = useLibrary();
  const isSaved = isItemSaved('book', book.slug);
  const { showToast } = useToast();
  const [citeOpen, setCiteOpen] = useState(false);

  const isRow = layout === 'row';
  const primaryFormat = book.formats[0];

  const handleAddToDemoCart = () => {
    if (!primaryFormat) return;
    addToCart({
      bookSlug: book.slug,
      title: book.title,
      authorsLabel: book.authors.map((a) => a.name).join(', '),
      sampleIsbn: primaryFormat.sampleIsbn,
      format: primaryFormat.format,
      samplePriceUsd: primaryFormat.samplePriceUsd,
      quantity: 1,
    });
    showToast({
      title: 'Added to Demo Cart',
      message: `${book.title} (${primaryFormat.format})`,
      variant: 'success',
    });
  };

  const handleToggleSave = () => {
    const next = toggleSaved({
      entityType: 'book',
      slug: book.slug,
      title: book.title,
      url: `/books/${book.slug}`,
      authorsLabel: book.authors.map((a) => a.name).join(', '),
      year: book.year,
      sampleDoi: book.sampleDoi,
    });
    if (next === undefined) return;
    showToast({
      title: next ? 'Book Saved to Library' : 'Removed from Saved Library',
      message: book.title,
      variant: next ? 'success' : 'info',
    });
  };

  const citationInput: CitationInput = {
    id: book.id,
    entityType: 'book',
    title: `${book.title}: ${book.subtitle}`,
    authors: book.authors.map((a) => a.name),
    year: book.year,
    publishedDate: book.publishedDate,
    publisher: 'Xilvora Ink (Demonstration Press)',
    sampleDoi: book.sampleDoi,
    sampleIsbn: book.sampleIsbn,
    urlPath: `/books/${book.slug}`,
  };

  return (
    <article
      className={`group min-w-0 rounded-card border border-border bg-page shadow-ambient transition-colors hover:border-ink ${
        isRow
          ? 'flex flex-col gap-4 p-5'
          : 'flex h-full flex-col justify-between p-4'
      }`}
    >
      <div
        className={
          isRow
            ? 'flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start'
            : 'flex min-w-0 flex-col gap-4'
        }
      >
        <div
          className={`relative mx-auto shrink-0 sm:mx-0 ${
            isRow ? 'h-48 w-36' : 'h-56 w-full'
          }`}
        >
          <Link
            to={`/books/${book.slug}`}
            className="block h-full w-full overflow-hidden rounded-cover border border-border transition-transform duration-300 group-hover:scale-[1.01]"
            aria-label={`View ${book.title}`}
          >
            <BookCoverSvg
              title={book.title}
              subtitle={book.subtitle}
              bookType={book.bookType}
              tone={book.coverTone}
              className="h-full w-full"
            />
          </Link>
          {!isRow && (
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={isSaved ? `Remove ${book.title} from saved` : `Save ${book.title}`}
              aria-pressed={isSaved}
              className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-page transition-colors ${
                isSaved ? 'text-error' : 'text-muted hover:text-ink'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {book.accessModel === 'Open Access' && (
              <span className="rounded-full bg-lime px-3 py-0.5 text-[11px] font-bold text-ink">
                Open Access
              </span>
            )}
            {book.bestseller && (
              <span className="rounded-full bg-error px-3 py-0.5 text-[11px] font-bold text-white">
                Featured
              </span>
            )}
            <span className="rounded-full border border-ink/80 px-3 py-0.5 text-[11px] font-medium text-ink">
              Peer Reviewed
            </span>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
              {book.bookType}
            </span>
          </div>

          <h3 className="mt-2.5 font-editorial text-[20px] font-medium leading-[26px] tracking-[-0.01em] text-ink break-words">
            <Link
              to={`/books/${book.slug}`}
              className="hover:underline decoration-lime decoration-2 underline-offset-4"
            >
              {book.title}
            </Link>
          </h3>

          <p className="mt-1 text-xs text-muted">
            {book.authors.map((author, index) => (
              <span key={author.authorSlug}>
                {index > 0 && ', '}
                <Link
                  to={`/authors/${author.authorSlug}`}
                  className="hover:text-ink hover:underline"
                >
                  {author.name}
                </Link>
              </span>
            ))}{' '}
            · {book.edition} · {book.year}
          </p>

          <p className="mt-1 text-xs text-muted">
            ISBN (Demo): <code className="text-ink">{book.sampleIsbn}</code>
          </p>

          {isRow && (
            <p className="mt-3 font-editorial text-[16px] leading-relaxed text-charcoal line-clamp-2">
              {book.synopsis}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {book.formats.slice(0, 2).map((fmt) => (
              <span
                key={fmt.format}
                className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink"
              >
                {fmt.format.replace(' (PDF/ePub)', '')}
              </span>
            ))}
          </div>
        </div>
      </div>

      {isRow ? (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
          <Link
            to={`/books/${book.slug}`}
            className="inline-flex min-h-[38px] items-center rounded-full bg-lime px-5 py-2 text-xs font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            Read Online
          </Link>
          {primaryFormat && primaryFormat.samplePriceUsd > 0 && (
            <button
              type="button"
              onClick={handleAddToDemoCart}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-ink px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-surface"
            >
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buy (${primaryFormat.samplePriceUsd.toFixed(0)} Demo)</span>
            </button>
          )}
          <Link
            to={`/books/${book.slug}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Details</span>
          </Link>
          <button
            type="button"
            onClick={() => setCiteOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-2 text-xs font-medium text-muted hover:text-ink"
          >
            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cite</span>
          </button>
          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={isSaved}
            className={`ml-auto inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
              isSaved ? 'font-bold text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-ink text-ink' : ''}`} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="text-lg font-bold text-ink">
            {primaryFormat?.samplePriceUsd === 0
              ? 'Open Access'
              : `$${primaryFormat?.samplePriceUsd.toFixed(2) ?? '0.00'}`}
          </span>
          {primaryFormat && primaryFormat.samplePriceUsd > 0 ? (
            <button
              type="button"
              onClick={handleAddToDemoCart}
              className="rounded-full bg-lime px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              Add to cart
            </button>
          ) : (
            <Link
              to={`/books/${book.slug}`}
              className="rounded-full bg-lime px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              Read online
            </Link>
          )}
        </div>
      )}

      <Modal
        isOpen={citeOpen}
        onClose={() => setCiteOpen(false)}
        title="Cite This Book"
        subtitle={book.title}
        size="lg"
      >
        <CitationBlock item={citationInput} />
      </Modal>
    </article>
  );
}

export default BookCard;
