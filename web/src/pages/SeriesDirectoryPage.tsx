import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers, Users } from 'lucide-react';
import { findBySlug, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { BookCoverSvg } from '../components/common/EditorialMedia';

export function SeriesDirectoryPage() {
  const [allBooks, allSeries, allSubjects] = useCatalogues('books', 'series', 'subjects');
  usePageSeo({
    title: 'Scholarly Book Series',
    description:
      'Explore curated Xilvora Ink monograph, handbook, and textbook series across intelligent systems, computational mathematics, sustainable engineering, clinical informatics, and digital governance.',
    canonicalPath: '/series',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Curated Collections"
        title="Scholarly Book Series"
        subtitle="Interdisciplinary monograph, handbook, and textbook series curated by international series editors."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Books', to: '/books' },
          { label: 'Book Series' },
        ]}
        badge={`${allSeries.length} Active Series (Demo)`}
      >
        <Link
          to="/books"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Browse All Books</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {allSeries.map((series) => {
          const seriesBooks = allBooks.filter((b) => b.seriesSlug === series.slug);

          return (
            <section
              key={series.slug}
              aria-labelledby={`series-${series.slug}`}
              className="rounded-card border border-border bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-editorial bg-lightBlue px-2.5 py-0.5 font-semibold text-navy">
                      <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>Book Series</span>
                    </span>
                    <span className="font-mono text-muted">
                      Sample Series ISSN: {series.issnDemo}
                    </span>
                  </div>

                  <h2
                    id={`series-${series.slug}`}
                    className="font-serif text-xl font-bold text-navy sm:text-2xl"
                  >
                    <Link
                      to={`/books?series=${series.slug}`}
                      className="hover:text-primary hover:underline"
                    >
                      {series.name}
                    </Link>
                  </h2>

                  <p className="font-editorial text-base leading-relaxed text-ink">
                    {series.description}
                  </p>

                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <strong className="text-navy">Series Editors (Demo):</strong>
                    <span>{series.editors.join(', ')}</span>
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {series.subjectSlugs.map((subSlug) => {
                      const sub = findBySlug(allSubjects, subSlug);
                      return (
                        <Link
                          key={subSlug}
                          to={`/subjects/${subSlug}`}
                          className="rounded-editorial border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                        >
                          {sub?.name ?? subSlug}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <Link
                  to={`/books?series=${series.slug}`}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <span>View Series Books ({seriesBooks.length})</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {seriesBooks.length > 0 && (
                <div className="mt-5">
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
                    Volumes in This Series
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {seriesBooks.map((book) => (
                      <article
                        key={book.id}
                        className="flex items-start gap-4 rounded-editorial border border-border bg-surface/60 p-4"
                      >
                        <Link
                          to={`/books/${book.slug}`}
                          className="shrink-0"
                          aria-label={`View ${book.title}`}
                        >
                          <BookCoverSvg
                            title={book.title}
                            subtitle={book.subtitle}
                            bookType={book.bookType}
                            tone={book.coverTone}
                            className="h-28 w-20"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                            {book.bookType} · {book.year}
                          </span>
                          <h4 className="mt-1 font-serif text-base font-bold text-navy">
                            <Link
                              to={`/books/${book.slug}`}
                              className="hover:text-primary hover:underline"
                            >
                              {book.title}
                            </Link>
                          </h4>
                          <p className="mt-1 text-xs text-muted">
                            {book.authors.map((a) => a.name).join(', ')}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-muted">
                            Sample ISBN: {book.sampleIsbn}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default SeriesDirectoryPage;
