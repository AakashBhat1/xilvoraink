import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, FolderOpen, Sparkles } from 'lucide-react';
import { findBySlug, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import type { ScholarlyCollection } from '../types/publishing';

const CATEGORIES: Array<'All' | ScholarlyCollection['category']> = [
  'All',
  'Thematic Collection',
  'SDG Impact',
  'Open Research',
  'Methodology',
];

export function CollectionsPage() {
  const [allArticles, allBooks, allCollections, allJournals] = useCatalogues('articles', 'books', 'collections', 'journals');
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>('All');

  usePageSeo({
    title: 'Curated Research Collections',
    description:
      'Explore thematic collections, UN SDG Impact showcases, Open Research toolkits, and reproducible methodology reading lists on Xilvora Ink.',
    canonicalPath: '/collections',
    ogType: 'website',
  });

  const visibleCollections =
    selectedCategory === 'All'
      ? allCollections
      : allCollections.filter((c) => c.category === selectedCategory);

  return (
    <div>
      <PageHeader
        eyebrow="Curated Reading Lists"
        badge="Thematic & SDG"
        title="Scholarly Collections"
        subtitle="Interdisciplinary article clusters, monographs, and journal showcases curated by our editorial advisory boards."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Collections' },
        ]}
      >
        <Link
          to="/special-issues"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          View Special Issues
        </Link>
        <Link
          to="/search"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
        >
          Search All Content
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        {/* Category Pills */}
        <div
          className="mb-8 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter collections by category"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-lime text-ink font-semibold'
                    : 'border border-border bg-page text-charcoal hover:border-ink hover:text-ink'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="space-y-8">
          {visibleCollections.map((collection) => {
            const itemsArticles = collection.articleSlugs
              .map((s) => findBySlug(allArticles, s))
              .filter((x): x is NonNullable<typeof x> => Boolean(x));
            const itemsBooks = collection.bookSlugs
              .map((s) => findBySlug(allBooks, s))
              .filter((x): x is NonNullable<typeof x> => Boolean(x));
            const itemsJournals = collection.journalSlugs
              .map((s) => findBySlug(allJournals, s))
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            return (
              <section
                key={collection.id}
                id={collection.slug}
                className="ambient-card rounded-card border border-border bg-page p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {collection.category}
                    </span>
                    <span className="rounded-full bg-surface-soft px-3 py-0.5 text-xs font-medium text-charcoal">
                      {collection.publishedYear} · {collection.openAccessCount} Open Access
                    </span>
                  </div>
                  <span className="text-xs text-muted">
                    Curator: {collection.curator} ({collection.curatorAffiliation})
                  </span>
                </div>

                <h2 className="mt-4 font-editorial text-2xl font-medium text-ink">
                  {collection.title}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-charcoal">
                  {collection.description}
                </p>

                <div className="mt-6 grid gap-6 border-t border-border pt-6 lg:grid-cols-3">
                  {/* Featured Articles */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Included Articles ({itemsArticles.length})</span>
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {itemsArticles.map((art) => (
                        <li key={art.id} className="text-sm">
                          <Link
                            to={`/articles/${art.slug}`}
                            className="font-medium text-ink hover:underline"
                          >
                            {art.title}
                          </Link>
                          <p className="text-xs text-muted">
                            {art.articleType} · {art.year}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Included Books */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Books & Handbooks ({itemsBooks.length})</span>
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {itemsBooks.map((bk) => (
                        <li key={bk.id} className="text-sm">
                          <Link
                            to={`/books/${bk.slug}`}
                            className="font-medium text-ink hover:underline"
                          >
                            {bk.title}
                          </Link>
                          <p className="text-xs text-muted">
                            {bk.bookType} · {bk.year}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Participating Journals */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Participating Journals ({itemsJournals.length})</span>
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {itemsJournals.map((jr) => (
                        <li key={jr.id} className="text-sm">
                          <Link
                            to={`/journals/${jr.slug}`}
                            className="font-medium text-ink hover:underline"
                          >
                            {jr.title}
                          </Link>
                          <p className="text-xs text-muted">
                            {jr.accessModel} · {jr.frequency}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CollectionsPage;
