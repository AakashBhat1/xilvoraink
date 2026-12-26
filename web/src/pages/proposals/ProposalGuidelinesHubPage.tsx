import { Link } from 'react-router-dom';
import { BookOpen, CalendarDays, Download, FileText } from 'lucide-react';
import {
  PROPOSAL_GUIDELINES,
  PROPOSAL_TEMPLATES,
  downloadProposalTemplate,
} from '../../data/proposalGuidelines';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';
import type { ProposalCategory } from '@xilvoraink/contracts';

const TEMPLATE_GROUPS: {
  category: ProposalCategory;
  heading: string;
  guidelineTo: string;
  submitTo: string;
  icon: typeof BookOpen;
}[] = [
  {
    category: 'book',
    heading: 'Book & Edited Volume Templates',
    guidelineTo: '/proposal-guidelines/books',
    submitTo: '/submit-proposal/book',
    icon: BookOpen,
  },
  {
    category: 'journal',
    heading: 'New Journal Proposal Templates',
    guidelineTo: '/proposal-guidelines/journals',
    submitTo: '/submit-proposal/journal',
    icon: FileText,
  },
  {
    category: 'conference',
    heading: 'Conference Proceedings Templates',
    guidelineTo: '/proposal-guidelines/conference-proceedings',
    submitTo: '/submit-proposal/conference',
    icon: CalendarDays,
  },
];

export function ProposalGuidelinesHubPage() {
  usePageSeo({
    title: 'Publishing Proposal Guidelines & Template Download Center | Xilvora Ink',
    description:
      'Access category-specific publishing guidelines and download 15 prepared proposal, editorial board, CFP, and TOC templates.',
    canonicalPath: '/publishing-guidelines',
  });

  const guidelines = Object.values(PROPOSAL_GUIDELINES);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Configurable Proposed Guidelines & Document Center"
        badge="15 Downloadable Templates"
        title="Publishing Guidelines & Document Center"
        subtitle="Select your publishing category to inspect tailored preparation standards and download structured templates cleanly generated in-browser."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Guidelines & Templates' },
        ]}
      >
        <Link
          to="/proposal-tracking"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Track a Proposal
        </Link>
        <Link
          to="/submit-proposal"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
        >
          Submit a Publishing Proposal
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* Category Guideline Centers */}
        <section>
          <h2 className="text-2xl font-bold text-ink">
            Independent Category Guideline Centers
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Disclaimer: Guidelines shown reflect proposed configurable Xilvora Ink prototype standards rather than official rules of Springer Nature, IEEE, Elsevier, or Wiley.
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {guidelines.map((g) => (
              <article
                key={g.slug}
                className="ambient-card flex flex-col justify-between rounded-card border border-border bg-page p-6"
              >
                <div>
                  <span className="rounded-full bg-surface-soft px-3 py-0.5 text-[11px] font-bold text-ink">
                    {g.eyebrow}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-ink">{g.title}</h3>
                  <p className="mt-2 font-editorial text-sm text-charcoal">
                    {g.overview}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-4">
                  <Link
                    to={`/proposal-guidelines/${g.slug}`}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-full bg-lime px-4 text-xs font-bold text-ink hover:bg-lime-hover"
                  >
                    Read Full Guidelines
                  </Link>
                  <Link
                    to={g.submitPath}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-ink px-4 text-xs font-bold text-ink hover:bg-surface"
                  >
                    Start Form
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Document Download Center (5+5+5 = 15 Real Generated Templates) */}
        <section id="templates" className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-ink">
              Proposal Template Download Center
            </h2>
            <p className="mt-1 text-sm text-muted">
              Download prepared templates and CSV spreadsheets (ready to re-import directly into the Book TOC and Journal Editorial Board forms).
            </p>
          </div>

          <div className="space-y-8">
            {TEMPLATE_GROUPS.map((group) => {
              const Icon = group.icon;
              const items = PROPOSAL_TEMPLATES.filter(
                (t) => t.category === group.category,
              );
              return (
                <div
                  key={group.category}
                  className="rounded-card border border-border bg-surface p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span>{group.heading}</span>
                    </h3>
                    <div className="flex gap-3 text-xs font-semibold">
                      <Link
                        to={group.guidelineTo}
                        className="text-ink underline decoration-lime decoration-2 underline-offset-4"
                      >
                        Category Guide →
                      </Link>
                      <Link
                        to={group.submitTo}
                        className="text-muted hover:text-ink"
                      >
                        Start Submission →
                      </Link>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="flex flex-col justify-between rounded-card border border-border bg-page p-4 shadow-ambient"
                      >
                        <div>
                          <p className="text-sm font-bold text-ink">{tpl.title}</p>
                          <p className="mt-1 text-xs text-muted">{tpl.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadProposalTemplate(tpl)}
                          className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-ink px-4 text-xs font-bold text-ink transition-colors hover:bg-lime"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Download {tpl.fileName.split('.').pop()?.toUpperCase()}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

export default ProposalGuidelinesHubPage;
