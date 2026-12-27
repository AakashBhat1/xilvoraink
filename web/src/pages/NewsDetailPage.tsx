import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, User } from 'lucide-react';
import { useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { ErrorState } from '../components/common/ErrorState';

export function NewsDetailPage() {
  const [allNews] = useCatalogues('news');
  const { slug = '' } = useParams<{ slug: string }>();
  const item = useCatalogueRecord('news', slug);

  usePageSeo({
    title: item ? item.title : 'News Article Not Found',
    description: item
      ? item.summary
      : 'The requested research news briefing could not be found.',
    canonicalPath: item ? `/news/${item.slug}` : `/news/${slug}`,
    ogType: 'article',
  });

  if (!item) {
    return (
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="News Briefing Not Found"
          message={`No news article matched "${slug}". Return to Research News to browse all announcements.`}
          homeTo="/news"
        />
      </div>
    );
  }

  const otherNews = allNews.filter((n) => n.slug !== item.slug).slice(0, 3);

  return (
    <div>
      <PageHeader
        eyebrow={`Research News · ${item.category}`}
        badge={item.publishedDate}
        title={item.title}
        subtitle={item.summary}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Research News', to: '/news' },
          { label: item.title },
        ]}
      >
        <Link
          to="/news"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All News</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,680px)_1fr]">
          <article className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 border-b border-border pb-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="font-semibold text-navy">{item.author}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                <time dateTime={item.publishedDate}>{item.publishedDate}</time>
              </span>
              <span className="rounded-editorial border border-primary/25 bg-lightBlue px-2 py-0.5 font-semibold text-primary">
                {item.category}
              </span>
            </div>

            <div className="editorial-prose space-y-5 text-base leading-relaxed sm:text-lg">
              {item.bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {item.relatedLinks.length > 0 && (
              <section
                aria-label="Related Platform Resources"
                className="mt-8 rounded-card border border-border bg-surface p-5"
              >
                <h2 className="text-sm font-bold uppercase tracking-wide text-navy">
                  Related Resources
                </h2>
                <ul className="mt-3 space-y-2">
                  {item.relatedLinks.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          <aside aria-label="More Research News" className="space-y-4">
            <div className="rounded-card border border-border bg-page p-5">
              <h2 className="border-b border-border pb-3 text-sm font-bold uppercase tracking-wide text-navy">
                More from Xilvora Ink
              </h2>
              <ul className="divide-y divide-border">
                {otherNews.map((other) => (
                  <li key={other.id} className="py-3.5 first:pt-3 last:pb-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                      {other.category} · {other.publishedDate}
                    </span>
                    <h3 className="mt-1 font-serif text-sm font-bold text-navy">
                      <Link
                        to={`/news/${other.slug}`}
                        className="hover:text-primary hover:underline"
                      >
                        {other.title}
                      </Link>
                    </h3>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default NewsDetailPage;
