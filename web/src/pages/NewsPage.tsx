import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type { NewsItem } from '../types/publishing';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { EmptyState } from '../components/common/EmptyState';

const NEWS_CATEGORIES: ('All' | NewsItem['category'])[] = [
  'All',
  'Editorial',
  'Open Science',
  'Community',
  'Platform Update',
];

export function NewsPage() {
  const [allNews] = useCatalogues('news');
  usePageSeo({
    title: 'Research News & Editorial Announcements',
    description:
      'Latest editorial governance updates, Open Science initiatives, special issue spotlights, and platform improvements from Xilvora Ink.',
    canonicalPath: '/news',
    ogType: 'website',
  });

  const [activeCategory, setActiveCategory] =
    useState<(typeof NEWS_CATEGORIES)[number]>('All');

  const filteredNews = useMemo(() => {
    if (activeCategory === 'All') return allNews;
    return allNews.filter((item) => item.category === activeCategory);
  }, [activeCategory, allNews]);

  return (
    <div>
      <PageHeader
        eyebrow="Announcements & Updates"
        badge={`${allNews.length} Published Briefings`}
        title="Research News & Platform Announcements"
        subtitle="Stay informed on editorial charters, open-access waiver modeling, special issue openings, and accessibility releases."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Research News' },
        ]}
      >
        <Link
          to="/press"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Press Office
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Category Filter Bar */}
        <div
          role="group"
          aria-label="Filter news by category"
          className="flex flex-wrap items-center gap-2 border-b border-border pb-4"
        >
          {NEWS_CATEGORIES.map((category) => {
            const count =
              category === 'All'
                ? allNews.length
                : allNews.filter((n) => n.category === category).length;
            const active = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-editorial border px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-page text-navy hover:border-primary hover:bg-lightBlue hover:text-primary'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-editorial px-1.5 py-0.5 text-xs ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-surface text-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filteredNews.length === 0 ? (
          <EmptyState
            title="No news items in this category"
            description="Select All to inspect every announcement."
            actionLabel="Show All News"
            onAction={() => setActiveCategory('All')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-5 sm:p-6 transition-colors hover:border-secondary/60"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-editorial border border-primary/25 bg-lightBlue px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <time dateTime={item.publishedDate}>
                        {item.publishedDate}
                      </time>
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-navy">
                    <Link
                      to={`/news/${item.slug}`}
                      className="transition-colors hover:text-primary hover:underline"
                    >
                      {item.title}
                    </Link>
                  </h2>

                  <p className="mt-2 font-editorial text-base leading-relaxed text-ink">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <User className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{item.author}</span>
                  </span>

                  <Link
                    to={`/news/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Read Full Briefing</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default NewsPage;
