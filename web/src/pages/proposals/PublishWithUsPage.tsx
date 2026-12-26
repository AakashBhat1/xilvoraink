import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Download,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import {
  PROPOSAL_TEMPLATES,
  downloadProposalTemplate,
} from '../../data/proposalGuidelines';
import { usePageSeo } from '../../utils/seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { ProposalLandingCard } from '../../components/proposals/ProposalLandingCard';

const WORKFLOW_STAGES = [
  'Proposal Submission',
  'Initial Screening',
  'Editorial Evaluation',
  'Peer/Technical Assessment (Where Applicable)',
  'Decision',
  'Contracting',
  'Production',
  'Publication',
];

const COMPARISON_ROWS = [
  {
    aspect: 'Primary Work',
    book: 'Research monographs, edited volumes, textbooks, reference handbooks',
    journal: 'New scholarly journals, society partnerships & journal transfers',
    conference: 'Peer-reviewed conference, symposium & workshop proceedings volumes',
  },
  {
    aspect: 'Key Leadership',
    book: 'Authors, co-authors, volume editors, series editors',
    journal: 'Editor-in-Chief, Associate/Section Editors, Editorial Board',
    conference: 'General Chair, Program Chair, Publication Chair & TPC',
  },
  {
    aspect: 'Essential Material',
    book: 'Annotated Table of Contents, sample chapter, competing-title analysis',
    journal: 'Aims & Scope charter, board roster, 3-year submission & OA sustainability plan',
    conference: 'CFP, technical tracks, TPC list, peer review & plagiarism guidelines',
  },
  {
    aspect: 'Assessment Focus',
    book: 'Originality, chapter coherence, author authority & institutional demand',
    journal: 'Unmet discipline need, board breadth, review rigor & 5-year viability',
    conference: 'Event legitimacy, ≥2 reviewers/paper rigor, TPC credentials & audit',
  },
];

export function PublishWithUsPage() {
  usePageSeo({
    title: 'Publish With Us — Academic Publishing Proposals | Xilvora Ink',
    description:
      'Submit scholarly book proposals, new journal launch dossiers, and conference proceedings partnerships to Xilvora Ink.',
    canonicalPath: '/publish-with-us',
  });

  return (
    <PageTransition>
      {/* Hero */}
      <section className="hero-glow border-b border-border bg-page py-16 md:py-20">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Publish With Us' }]} />

          <div className="mt-6 max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1 text-xs font-medium text-ink">
              <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
              <span>Scholarly Commissioning &amp; Partnerships (Demo Portal)</span>
            </span>

            <h1 className="mt-5 font-sans text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Bring Your Research and Ideas to the World
            </h1>
            <p className="mt-4 max-w-2xl font-editorial text-lg leading-relaxed text-charcoal sm:text-xl">
              Partner with our publishing team to develop scholarly books, launch impactful academic journals, and publish high-quality conference proceedings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/submit-proposal"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <span>Submit a Proposal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#publishing-opportunities"
                className="inline-flex min-h-[48px] items-center rounded-full border border-ink bg-page px-7 py-3 text-sm font-bold text-ink transition-colors hover:bg-surface"
              >
                Explore Publishing Opportunities
              </a>
              <Link
                to="/proposal-tracking"
                className="inline-flex min-h-[48px] items-center gap-1.5 px-3 text-sm font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Track Existing Proposal</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Three Major Publishing Cards */}
      <section
        id="publishing-opportunities"
        className="mx-auto max-w-container scroll-mt-28 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Proposal Categories
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Each publishing format uses its own tailored submission workflow, document templates, and evaluation criteria.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">
          <ProposalLandingCard
            icon={BookOpen}
            badgeText="9-Step Proposal"
            title="Propose a Book"
            description="Publish research monographs, edited volumes, textbooks, reference works, and professional academic books."
            formats={[
              'Research Monographs',
              'Edited Volumes',
              'Textbooks',
              'Reference Books',
              'Professional Handbooks',
              'Multivolume Works',
            ]}
            ctaLabel="Submit Book Proposal"
            ctaTo="/submit-proposal/book"
            exploreLabel="Explore Book Publishing"
            exploreTo="/publish-with-us/books"
          />

          <ProposalLandingCard
            icon={FileText}
            badgeText="9-Step Dossier"
            title="Launch a Journal"
            description="Propose a new scholarly journal with a defined scope, editorial leadership, peer-review framework, and sustainable publishing strategy."
            formats={[
              'New Journal Proposals',
              'Journal Partnership',
              'Society Journals',
              'Institutional Journals',
              'Journal Transfers or Publishing Partnerships',
            ]}
            ctaLabel="Submit Journal Proposal"
            ctaTo="/submit-proposal/journal"
            exploreLabel="Explore Journal Launches"
            exploreTo="/publish-with-us/journals"
          />

          <ProposalLandingCard
            icon={CalendarDays}
            badgeText="10-Step Dossier"
            title="Publish Conference Proceedings"
            description="Partner with our publishing team to publish peer-reviewed proceedings from academic conferences, symposia, and research events."
            formats={[
              'International Conferences',
              'National Conferences',
              'Academic Symposia',
              'Research Workshops',
              'Edited Conference Volumes',
              'Recurring Conference Series',
            ]}
            ctaLabel="Submit Conference Proposal"
            ctaTo="/submit-proposal/conference"
            exploreLabel="Explore Conference Partnerships"
            exploreTo="/publish-with-us/conference-proceedings"
          />
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Compare Publishing Pathways
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Understand the scope, leadership team requirements, and commissioning review criteria across all three categories.
            </p>
          </div>

          <div className="overflow-x-auto rounded-card border border-border bg-page shadow-ambient">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-surface">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-muted">
                    Dimension
                  </th>
                  <th className="px-5 py-3.5 font-bold text-ink">Book Publishing</th>
                  <th className="px-5 py-3.5 font-bold text-ink">Journal Launch / Transfer</th>
                  <th className="px-5 py-3.5 font-bold text-ink">Conference Proceedings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <th className="px-5 py-4 align-top text-xs font-bold uppercase tracking-wide text-ink">
                      {row.aspect}
                    </th>
                    <td className="px-5 py-4 align-top text-charcoal">{row.book}</td>
                    <td className="px-5 py-4 align-top text-charcoal">{row.journal}</td>
                    <td className="px-5 py-4 align-top text-charcoal">{row.conference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Editorial Workflow & Responsibility Statement */}
      <section className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">
            Transparent Proposal &amp; Editorial Evaluation Workflow
          </h2>
          <p className="mt-2 text-sm text-muted">
            Every submitted proposal passes through structured screening and discipline assessment prior to formal contracting.
          </p>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STAGES.map((stage, idx) => (
            <li
              key={stage}
              className="rounded-card border border-border bg-page p-4 shadow-ambient"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
                {idx + 1}
              </span>
              <p className="mt-3 text-sm font-bold text-ink">{stage}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-start gap-3 rounded-card border border-ink/20 bg-surface p-5 text-xs leading-relaxed text-charcoal">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
          <div>
            <p className="font-bold text-ink">
              Editorial Independence &amp; Non-Guarantee Disclosure
            </p>
            <p className="mt-1">
              Submission of a book, journal, or conference proposal initiates review only and does not guarantee editorial acceptance, contract execution, publication within a fixed timeframe, DOI assignment, or inclusion/indexing in Scopus, Web of Science, PubMed, IEEE Xplore, or SpringerLink. All terms and policies remain subject to formal publisher agreements.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Template Downloads & Guidelines Links */}
      <section className="border-t border-border bg-surface py-14">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-ink">
                Featured Proposal Templates &amp; Guidelines
              </h2>
              <p className="mt-1 text-sm text-muted">
                Download sample frameworks or open our Document Download Center for all 15 templates.
              </p>
            </div>
            <Link
              to="/publishing-guidelines"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-xs font-bold text-page hover:bg-charcoal"
            >
              <span>All Guidelines &amp; Templates</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PROPOSAL_TEMPLATES.filter((t) =>
              ['tpl-book-proposal', 'tpl-journal-proposal', 'tpl-conf-proposal'].includes(
                t.id,
              ),
            ).map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-5 shadow-ambient"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-olive">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tpl.category} Template</span>
                  </span>
                  <h3 className="mt-2 text-base font-bold text-ink">{tpl.title}</h3>
                  <p className="mt-1 text-xs text-muted">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadProposalTemplate(tpl)}
                  className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-ink px-4 text-xs font-bold text-ink hover:bg-lime"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download {tpl.fileName.split('.').pop()?.toUpperCase()}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default PublishWithUsPage;
