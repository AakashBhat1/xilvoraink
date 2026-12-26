import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Search, X } from 'lucide-react';
import type { SupportPageKey } from '../types/publishing';
import { SUPPORT_PAGES } from '../data/supportPages';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { Accordion } from '../components/common/Accordion';

export interface SupportPolicyPageProps {
  pageKey: SupportPageKey;
  onOpenCookiePreferences?: () => void;
}

export function SupportPolicyPage({
  pageKey,
  onOpenCookiePreferences,
}: SupportPolicyPageProps) {
  const data = SUPPORT_PAGES[pageKey];
  const [faqQuery, setFaqQuery] = useState('');
  const searchId = useId();

  usePageSeo({
    title: data.title,
    description: data.metaDescription,
    canonicalPath: data.path,
    ogType: 'website',
  });

  const filteredFaqs = useMemo(() => {
    if (!data.faqs) return [];
    const q = faqQuery.trim().toLowerCase();
    if (!q) return data.faqs;
    return data.faqs.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q),
    );
  }, [data.faqs, faqQuery]);

  return (
    <div>
      <PageHeader
        eyebrow={data.eyebrow}
        badge="Documentation & Policy"
        title={data.title}
        subtitle={data.subtitle}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: data.title },
        ]}
      >
        {pageKey === 'cookie-policy' && onOpenCookiePreferences && (
          <button
            type="button"
            onClick={onOpenCookiePreferences}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
          >
            <Cookie className="h-4 w-4" aria-hidden="true" />
            <span>Open Cookie Preferences</span>
          </button>
        )}
        {data.cta && (
          <Link
            to={data.cta.to}
            className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
          >
            {data.cta.label}
          </Link>
        )}
      </PageHeader>

      <div className="mx-auto max-w-container space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-8">
          {data.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="rounded-card border border-border bg-page p-5 sm:p-6"
            >
              <h2
                id={`${section.id}-heading`}
                className="font-serif text-xl font-bold text-navy"
              >
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 font-editorial text-base leading-relaxed text-ink">
                {section.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {pageKey === 'cookie-policy' && onOpenCookiePreferences && (
            <section
              aria-label="Manage Cookie Preferences"
              className="flex flex-col items-start justify-between gap-4 rounded-card border border-primary/30 bg-lightBlue p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="font-serif text-lg font-bold text-navy">
                  Adjust Local Storage &amp; Cookie Preferences
                </h2>
                <p className="mt-1 text-sm text-ink">
                  Review or update your Analytics (Demo) and Personalization (Demo) choices stored in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCookiePreferences}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
              >
                <Cookie className="h-4 w-4" aria-hidden="true" />
                <span>Open Cookie Preferences</span>
              </button>
            </section>
          )}

          {data.faqs && data.faqs.length > 0 && (
            <section aria-label="Frequently Asked Questions" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="font-serif text-xl font-bold text-navy">
                  Frequently Asked Questions
                </h2>
                {pageKey === 'help' && (
                  <div className="relative w-full max-w-xs">
                    <label htmlFor={searchId} className="visually-hidden">
                      Search Help Center FAQs
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      id={searchId}
                      type="search"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="Filter Help FAQs..."
                      className="min-h-[44px] w-full rounded-editorial border border-border bg-page pl-9 pr-9 text-base text-ink"
                    />
                    {faqQuery && (
                      <button
                        type="button"
                        onClick={() => setFaqQuery('')}
                        aria-label="Clear FAQ search"
                        className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-editorial text-muted hover:bg-surface"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {filteredFaqs.length > 0 ? (
                <Accordion
                  items={filteredFaqs}
                  allowMultiple
                  defaultOpenIds={[filteredFaqs[0].id]}
                />
              ) : (
                <p className="rounded-editorial border border-border bg-surface p-4 text-sm text-muted">
                  No FAQ entries matched &ldquo;{faqQuery}&rdquo;.
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default SupportPolicyPage;
