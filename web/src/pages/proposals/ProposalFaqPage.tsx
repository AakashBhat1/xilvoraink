import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { Accordion } from '../../components/common/Accordion';
import { PageTransition } from '../../components/common/MotionPrimitives';

interface ProposalFaqEntry {
  id: string;
  category: 'Books' | 'Journals' | 'Conferences' | 'Workflow & Ethics';
  title: string;
  content: string;
}

const PROPOSAL_FAQS: ProposalFaqEntry[] = [
  {
    id: 'pfaq-1',
    category: 'Workflow & Ethics',
    title: 'Does submitting a proposal guarantee acceptance or a publishing contract?',
    content:
      'No. Every book, new journal launch, and conference proceedings proposal undergoes screening, editorial assessment, and external peer/technical evaluation where applicable. Contracting and publication remain strictly contingent on formal approval.',
  },
  {
    id: 'pfaq-2',
    category: 'Books',
    title: 'Can I upload an Excel/CSV Table of Contents for a Book Proposal?',
    content:
      'Yes. In Step 4 of /submit-proposal/book you can add chapters manually or import a CSV spreadsheet using our downloadable template from the Document Download Center (/publishing-guidelines).',
  },
  {
    id: 'pfaq-3',
    category: 'Journals',
    title: 'Can you guarantee Scopus, Web of Science, or PubMed indexing for a new journal?',
    content:
      'No. External indexing databases apply independent longitudinal criteria years after regular publication history. Step 6 lets proposers note long-term indexing aspirations strictly as non-guaranteed goals.',
  },
  {
    id: 'pfaq-4',
    category: 'Conferences',
    title: 'Does an approved conference proceedings partnership guarantee inclusion in IEEE Xplore or SpringerLink?',
    content:
      'No. Xilvora Ink evaluates proceedings independently and never implies automatic acceptance into IEEE Xplore, SpringerLink, Scopus, or any external partner database.',
  },
  {
    id: 'pfaq-5',
    category: 'Conferences',
    title: 'How many independent reviewers per paper are expected for conference proceedings?',
    content:
      'At least two (2) independent reviewers per paper, supported by plagiarism screening and explicit conflict-of-interest isolation, are recommended under our proposed proceedings guidelines.',
  },
  {
    id: 'pfaq-6',
    category: 'Workflow & Ethics',
    title: 'How does proposal tracking work in this frontend demonstration?',
    content:
      'Submitting any proposal saves a persistent record in browser localStorage with a category-prefixed reference ID (e.g., BOOK-2026-0001, JOUR-2026-0001, CONF-2026-0001) inspectable via /proposal-tracking and the demo admin dashboard (/admin/proposals).',
  },
];

const CATEGORIES: Array<'All' | ProposalFaqEntry['category']> = [
  'All',
  'Books',
  'Journals',
  'Conferences',
  'Workflow & Ethics',
];

export function ProposalFaqPage() {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] =
    useState<(typeof CATEGORIES)[number]>('All');

  usePageSeo({
    title: 'Publishing Proposal FAQ | Xilvora Ink',
    description:
      'Frequently asked questions about proposing books, launching journals, publishing conference proceedings, templates, and proposal tracking.',
    canonicalPath: '/proposal-faq',
  });

  const filtered = PROPOSAL_FAQS.filter((item) => {
    if (selectedCat !== 'All' && item.category !== selectedCat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q)
    );
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Publish With Us · Help"
        badge="Proposals Knowledge Base"
        title="Publishing Proposals FAQ"
        subtitle="Answers covering book commissioning, journal launches, conference proceedings rigor, templates, and ethical disclosures."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Proposal FAQ' },
        ]}
      >
        <Link
          to="/publishing-guidelines"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Guidelines &amp; Templates
        </Link>
        <Link
          to="/submit-proposal"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
        >
          Submit Proposal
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
              placeholder="Filter questions (e.g., CSV, indexing, reviewers, contract)..."
              className="min-h-[46px] w-full rounded-full border border-border bg-page pl-11 pr-4 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCat(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCat === c
                    ? 'bg-lime text-ink'
                    : 'border border-border bg-page text-charcoal hover:border-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <Accordion
          items={filtered.map((f) => ({
            id: f.id,
            title: f.title,
            subtitle: f.category,
            content: <p className="text-sm leading-relaxed text-charcoal">{f.content}</p>,
          }))}
          defaultOpenIds={filtered.slice(0, 2).map((f) => f.id)}
        />
      </div>
    </PageTransition>
  );
}

export default ProposalFaqPage;
