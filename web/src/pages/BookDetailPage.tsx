import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  Quote,
  ShoppingCart,
} from 'lucide-react';
import { useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { useLibrary } from '../context/LibraryContext';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import type { CitationInput } from '../types/search';
import { Accordion } from '../components/common/Accordion';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { BookCoverSvg } from '../components/common/EditorialMedia';
import { ErrorState } from '../components/common/ErrorState';
import { Modal } from '../components/common/Modal';
import { PageTransition } from '../components/common/MotionPrimitives';
import { Tabs } from '../components/common/Tabs';
import { BookCard } from '../components/scholarly/BookCard';
import { CitationBlock } from '../components/scholarly/CitationBlock';
import { ShareButton } from '../components/scholarly/ShareButton';

export function BookDetailPage() {
  const [allBooks] = useCatalogues('books');
  const { slug } = useParams<{ slug: string }>();
  const book = useCatalogueRecord('books', slug);

  const { showToast } = useToast();
  const addToCart = usePublishingStore((s) => s.addToCart);
  const { recordView } = useLibrary();

  const [selectedFormatIdx, setSelectedFormatIdx] = useState(0);
  const [lookInsideOpen, setLookInsideOpen] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);
  const [bundleChecked, setBundleChecked] = useState(true);

  usePageSeo({
    title: book ? book.title : 'Book Not Found',
    description: book
      ? book.synopsis.slice(0, 155)
      : 'The requested book record could not be located.',
    canonicalPath: `/books/${slug ?? ''}`,
    ogType: 'book',
  });

  useEffect(() => {
    if (book) {
      setSelectedFormatIdx(0);
      recordView({
        entityType: 'book',
        slug: book.slug,
        title: book.title,
        url: `/books/${book.slug}`,
        subtitle: `${book.bookType} · ${book.edition}`,
      });
    }
  }, [book, recordView]);

  if (!book) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Book Record Not Found"
          message="The requested monograph or edited volume is unavailable in our demonstration catalog."
          homeTo="/books"
        />
      </div>
    );
  }

  const activeFormat = book.formats[selectedFormatIdx] ?? book.formats[0];
  const ebookFormat = book.formats.find((f) =>
    f.format.toLowerCase().includes('ebook'),
  );
  const relatedBooks = allBooks.filter((b) => b.slug !== book.slug).slice(0, 4);
  const companionBook = relatedBooks[0];

  const handleAddSelected = () => {
    if (!activeFormat) return;
    addToCart({
      bookSlug: book.slug,
      title: book.title,
      authorsLabel: book.authors.map((a) => a.name).join(', '),
      sampleIsbn: activeFormat.sampleIsbn,
      format: activeFormat.format,
      samplePriceUsd: activeFormat.samplePriceUsd,
      quantity: 1,
    });
    showToast({
      title: 'Added to Demo Cart',
      message: `${book.title} (${activeFormat.format})`,
      variant: 'success',
    });
  };

  const handleBuyEbook = () => {
    if (!ebookFormat) return;
    addToCart({
      bookSlug: book.slug,
      title: book.title,
      authorsLabel: book.authors.map((a) => a.name).join(', '),
      sampleIsbn: ebookFormat.sampleIsbn,
      format: ebookFormat.format,
      samplePriceUsd: ebookFormat.samplePriceUsd,
      quantity: 1,
    });
    showToast({
      title: 'eBook Added to Demo Cart',
      message: `${book.title} (${ebookFormat.format})`,
      variant: 'success',
    });
  };

  const handleAddBundle = () => {
    handleAddSelected();
    if (bundleChecked && companionBook?.formats[0]) {
      addToCart({
        bookSlug: companionBook.slug,
        title: companionBook.title,
        authorsLabel: companionBook.authors.map((a) => a.name).join(', '),
        sampleIsbn: companionBook.formats[0].sampleIsbn,
        format: companionBook.formats[0].format,
        samplePriceUsd: companionBook.formats[0].samplePriceUsd,
        quantity: 1,
      });
    }
    showToast({
      title: 'Bundle Added to Demo Cart',
      message: 'Selected monograph bundle added to your client-side cart.',
      variant: 'success',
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

  const bundleTotal =
    (activeFormat?.samplePriceUsd ?? 0) +
    (bundleChecked ? (companionBook?.formats[0]?.samplePriceUsd ?? 0) : 0);

  return (
    <PageTransition>
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Books', to: '/books' },
            { label: book.bookType, to: '/books' },
            { label: book.title },
          ]}
        />

        {/* Two-Column Book Detail Layout (Stitch book_detail) */}
        <div className="mt-6 flex flex-col items-start gap-10 lg:flex-row lg:gap-12">
          {/* Left Sticky Column (360px) */}
          <aside className="w-full shrink-0 space-y-6 lg:sticky lg:top-28 lg:w-[360px]">
            <div className="rounded-card border border-border bg-page p-5 shadow-ambient">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-cover border border-border bg-surface">
                <BookCoverSvg
                  title={book.title}
                  subtitle={book.subtitle}
                  bookType={book.bookType}
                  tone={book.coverTone}
                  className="h-full w-full"
                />
                <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-white">
                  {book.edition}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLookInsideOpen(true)}
                className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-ink text-sm font-bold text-ink transition-colors hover:bg-surface"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Look inside (Sample Chapter)</span>
              </button>
            </div>

            <div className="space-y-5 rounded-card border border-border bg-page p-5 shadow-ambient">
              <div>
                <p className="mb-2.5 text-xs font-medium text-muted">
                  Select Format (Sample Pricing — Demo)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {book.formats.map((fmt, idx) => {
                    const active = idx === selectedFormatIdx;
                    return (
                      <button
                        key={fmt.format}
                        type="button"
                        onClick={() => setSelectedFormatIdx(idx)}
                        className={`rounded-full px-2 py-2 text-center text-xs transition-all ${
                          active
                            ? 'bg-lime font-bold text-ink'
                            : 'bg-surface font-medium text-ink hover:bg-surface-container'
                        }`}
                      >
                        <span className="block truncate">
                          {fmt.format.replace(' (PDF/ePub)', '')}
                        </span>
                        <span className="block font-bold">
                          {fmt.samplePriceUsd === 0
                            ? 'Free'
                            : `$${fmt.samplePriceUsd}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                {activeFormat && (
                  <button
                    type="button"
                    onClick={handleAddSelected}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
                  >
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Add to Demo Cart —{' '}
                      {activeFormat.samplePriceUsd === 0
                        ? 'OA ($0)'
                        : `$${activeFormat.samplePriceUsd}`}
                    </span>
                  </button>
                )}

                {ebookFormat && (
                  <button
                    type="button"
                    onClick={handleBuyEbook}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-white transition-colors hover:bg-charcoal"
                  >
                    <span>
                      {ebookFormat.samplePriceUsd === 0
                        ? 'Download Sample eBook (OA)'
                        : `Add eBook — $${ebookFormat.samplePriceUsd}`}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-border pt-3">
                <Link
                  to="/contact?topic=book-inspection"
                  className="flex items-center justify-between text-xs font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                >
                  <span>Request inspection copy (Demo)</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <div className="flex items-start gap-2.5 rounded-lg bg-surface p-3">
                  <GraduationCap
                    className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                    aria-hidden="true"
                  />
                  <p className="text-xs text-muted">
                    <strong className="font-semibold text-ink">
                      Institutional Demo Access:
                    </strong>{' '}
                    Full-text formats available via{' '}
                    <Link
                      to="/institutions"
                      className="underline decoration-lime decoration-2"
                    >
                      University Library Hub
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <ShareButton
                  title={book.title}
                  url={`/books/${book.slug}`}
                  doi={book.sampleDoi}
                />
                <button
                  type="button"
                  onClick={() => setCiteOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:bg-surface hover:text-ink"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cite this book</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Editorial & Metadata Column */}
          <div className="min-w-0 flex-1 space-y-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink">
                <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                <span>Peer Reviewed</span>
              </span>
              {book.bestseller && (
                <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                  Featured Volume
                </span>
              )}
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted">
                {book.accessModel}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-editorial text-3xl font-medium leading-tight text-ink sm:text-[2.5rem]">
                {book.title}
              </h1>
              <p className="text-lg text-muted">{book.subtitle}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm text-ink">
                {book.authors.map((a) => (
                  <Link
                    key={a.authorSlug}
                    to={`/authors/${a.authorSlug}`}
                    className="inline-flex items-center gap-1.5 font-medium hover:underline decoration-lime decoration-2 underline-offset-4"
                  >
                    <span>{a.name}</span>
                    {a.orcidDemo && (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[9px] font-bold text-ink">
                        iD
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Key Metadata Grid */}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-medium text-muted">Sample ISBN (Demo)</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {book.sampleIsbn}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Publication Date</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {book.publishedDate}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Pages</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {book.pagesCount} pp.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Edition</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {book.edition} ({book.year})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Language</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {book.language}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Series</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  <Link
                    to="/series"
                    className="underline decoration-lime decoration-2"
                  >
                    {book.seriesName ?? 'Independent Monograph'}
                  </Link>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-medium text-muted">Sample DOI (Demo)</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
                  {book.sampleDoi}
                </dd>
              </div>
            </dl>

            {/* Tabbed Book Details */}
            <Tabs
              ariaLabel="Book details tabs"
              items={[
                {
                  id: 'overview',
                  label: 'Overview',
                  content: (
                    <div className="space-y-6">
                      <p className="font-editorial text-[17px] leading-[27px] text-ink">
                        {book.synopsis}
                      </p>

                      <div className="rounded-card border border-border bg-page p-6 shadow-ambient">
                        <h2 className="mb-4 text-base font-bold text-ink">
                          Key Takeaways &amp; Scope
                        </h2>
                        <ul className="grid grid-cols-1 gap-3 text-sm text-ink md:grid-cols-2">
                          {book.keyFeatures.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 items-center gap-6 rounded-card border border-border bg-surface p-6 sm:grid-cols-4">
                        <div className="sm:col-span-2">
                          <h2 className="text-base font-bold text-ink">
                            Scholarly Impact &amp; Metrics (Demo)
                          </h2>
                          <p className="mt-1 text-xs text-muted">
                            Simulated demonstration metrics for UX illustration.
                          </p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-ink">
                            {book.metrics.downloads.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted">
                            Chapter Downloads (Demo)
                          </p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-ink">
                            {book.metrics.citations}
                          </p>
                          <p className="text-xs text-muted">Citations (Demo)</p>
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'toc',
                  label: 'Table of Contents',
                  count: book.chapters.length,
                  content: (
                    <div className="space-y-4">
                      <Accordion
                        defaultOpenIds={[book.chapters[0]?.id ?? '']}
                        items={book.chapters.map((ch) => ({
                          id: ch.id,
                          title: `Chapter ${ch.chapterNumber}: ${ch.title}`,
                          subtitle: `pp. ${ch.pages} · Sample DOI: ${ch.sampleDoi}`,
                          content: (
                            <div className="space-y-3">
                              <p className="font-editorial text-sm leading-relaxed text-ink">
                                {ch.abstract}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                <span className="text-xs text-muted">
                                  {ch.authors.map((a) => a.name).join(', ')}
                                </span>
                                <Link
                                  to={`/books/${book.slug}/chapters/${ch.slug}`}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
                                >
                                  <span>Open Chapter Page</span>
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          ),
                        }))}
                      />
                    </div>
                  ),
                },
                {
                  id: 'authors',
                  label: 'About the Authors',
                  content: (
                    <div className="space-y-4">
                      {book.authors.map((a) => (
                        <div
                          key={a.authorSlug}
                          className="rounded-card border border-border bg-surface p-5"
                        >
                          <h2 className="text-base font-bold text-ink">
                            <Link
                              to={`/authors/${a.authorSlug}`}
                              className="hover:underline decoration-lime decoration-2"
                            >
                              {a.name}
                            </Link>
                          </h2>
                          <p className="mt-1 text-xs text-muted">
                            {a.affiliation}
                          </p>
                          {a.orcidDemo && (
                            <p className="mt-2 font-mono text-xs text-olive">
                              ORCID (Demo): {a.orcidDemo}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  id: 'reviews',
                  label: 'Reviews',
                  count: book.sampleReviews.length,
                  content: (
                    <div className="space-y-4">
                      {book.sampleReviews.map((rev, idx) => (
                        <blockquote
                          key={idx}
                          className="rounded-card border border-border bg-surface p-5"
                        >
                          <p className="font-editorial text-base text-ink">
                            “{rev.quote}”
                          </p>
                          <footer className="mt-3 text-xs font-bold text-muted">
                            — {rev.reviewer}, {rev.affiliation}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  ),
                },
                {
                  id: 'supplementary',
                  label: 'Supplementary Material',
                  count: book.supplementary.length,
                  content: (
                    <div className="space-y-3">
                      {book.supplementary.map((sup) => (
                        <div
                          key={sup.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-4"
                        >
                          <div>
                            <p className="text-sm font-bold text-ink">
                              {sup.title}
                            </p>
                            <p className="text-xs text-muted">
                              {sup.format} · {sup.sizeLabel} — {sup.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              showToast({
                                title: 'Sample Package Preview',
                                message: `${sup.title} is a frontend demonstration item.`,
                                variant: 'info',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink px-4 py-1.5 text-xs font-bold text-ink hover:bg-page"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>

        {/* Related Titles & Frequently Bought Together (Stitch book_detail) */}
        <section className="mt-16 border-t border-border pt-12">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Related titles
            </h2>
            <Link
              to="/books"
              className="inline-flex items-center gap-1 text-sm font-bold text-ink hover:underline decoration-lime decoration-2"
            >
              <span>Browse catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedBooks.map((rel) => (
              <BookCard key={rel.id} book={rel} layout="grid" />
            ))}
          </div>
        </section>

        {companionBook && (
          <section className="mt-12 rounded-card border border-border bg-surface p-6 sm:p-8">
            <h2 className="mb-4 text-lg font-bold text-ink">
              Frequently bought together (Demo Bundle)
            </h2>
            <div className="flex flex-col items-stretch justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3 rounded-card border border-border bg-page p-3">
                  <div className="h-14 w-10 overflow-hidden rounded-cover border border-border">
                    <BookCoverSvg
                      title={book.title}
                      bookType={book.bookType}
                      tone={book.coverTone}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-ink line-clamp-1">
                      {book.title}
                    </p>
                    <p className="text-muted">
                      {activeFormat?.format} · ${activeFormat?.samplePriceUsd ?? 0}
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-muted">+</span>

                <label className="flex cursor-pointer items-center gap-3 rounded-card border border-border bg-page p-3">
                  <input
                    type="checkbox"
                    checked={bundleChecked}
                    onChange={(e) => setBundleChecked(e.target.checked)}
                    className="h-4 w-4 accent-ink"
                  />
                  <div className="h-14 w-10 overflow-hidden rounded-cover border border-border">
                    <BookCoverSvg
                      title={companionBook.title}
                      bookType={companionBook.bookType}
                      tone={companionBook.coverTone}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-ink line-clamp-1">
                      {companionBook.title}
                    </p>
                    <p className="text-muted">
                      {companionBook.formats[0]?.format} · $
                      {companionBook.formats[0]?.samplePriceUsd ?? 0}
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-5">
                <div>
                  <p className="text-xs text-muted">
                    Demo bundle ({bundleChecked ? 2 : 1} items)
                  </p>
                  <p className="text-2xl font-bold text-ink">
                    ${bundleTotal.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddBundle}
                  className="rounded-full bg-lime px-6 py-3 text-sm font-bold text-ink hover:bg-lime-hover"
                >
                  Add bundle to cart
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Look Inside Sample Chapter Modal */}
      <Modal
        isOpen={lookInsideOpen}
        onClose={() => setLookInsideOpen(false)}
        title={`Look Inside: ${book.title}`}
        subtitle={book.chapters[0]?.title ?? 'Sample Chapter Excerpt (Demo)'}
        size="lg"
      >
        <div className="space-y-4 font-editorial text-base leading-relaxed text-ink">
          <p className="rounded-lg bg-surface p-3 font-sans text-xs text-muted">
            Demonstration chapter excerpt from Chapter 1 (pp.{' '}
            {book.chapters[0]?.pages ?? '1–24'}).
          </p>
          <p>{book.chapters[0]?.previewExcerpt || book.synopsis}</p>
          {book.chapters[0] && (
            <Link
              to={`/books/${book.slug}/chapters/${book.chapters[0].slug}`}
              onClick={() => setLookInsideOpen(false)}
              className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-sans text-xs font-bold text-ink hover:bg-lime-hover"
            >
              <span>Read Full Chapter Page</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={citeOpen}
        onClose={() => setCiteOpen(false)}
        title="Cite This Book"
        subtitle={book.title}
        size="lg"
      >
        <CitationBlock item={citationInput} />
      </Modal>
    </PageTransition>
  );
}

export default BookDetailPage;
