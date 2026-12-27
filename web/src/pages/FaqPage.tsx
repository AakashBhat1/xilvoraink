import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Search } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { Accordion } from '../components/common/Accordion';
import type { FaqEntry } from '../types/publishing';

const FAQ_CATEGORIES: Array<'All' | FaqEntry['category']> = [
  'All',
  'Authors',
  'Peer Review',
  'Open Access & APCs',
  'Librarians',
  'Orders & Account',
];

export function FaqPage() {
  const [allFaqs] = useCatalogues('faqs');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof FAQ_CATEGORIES)[number]>('All');

  usePageSeo({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about peer review, Open Access APCs, library licensing, and client-side demonstration workflows.',
    canonicalPath: '/faq',
    ogType: 'website',
  });

  const filtered = allFaqs.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        eyebrow="Platform Help & Knowledge Base"
        badge={`${allFaqs.length} Answers`}
        title="Frequently Asked Questions"
        subtitle="Clear guidance for authors, reviewers, editors, and acquisition librarians across Xilvora Ink."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Help Desk', to: '/help' },
          { label: 'FAQ' },
        ]}
      >
        <Link
          to="/help"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Help Center
        </Link>
        <Link
          to="/contact"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
        >
          Contact Support Desk
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., LaTeX, APC waiver, COUNTER, localStorage)..."
              aria-label="Search frequently asked questions"
              className="min-h-[48px] w-full rounded-full border border-border bg-page pl-11 pr-5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter FAQs by category"
          >
            {FAQ_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-lime text-ink'
                      : 'border border-border bg-page text-charcoal hover:border-ink hover:text-ink'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length > 0 ? (
          <Accordion
            items={filtered.map((item) => ({
              id: item.id,
              title: item.title,
              subtitle: item.category,
              content: (
                <p className="font-editorial text-base leading-relaxed text-charcoal">
                  {item.content}
                </p>
              ),
            }))}
            defaultOpenIds={filtered.slice(0, 2).map((f) => f.id)}
          />
        ) : (
          <div className="rounded-card border border-border bg-surface p-8 text-center">
            <HelpCircle className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">
              No FAQ entries match your query.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-lime px-4 py-1.5 text-xs font-semibold text-ink hover:bg-lime-hover"
            >
              Show All Questions
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default FaqPage;
