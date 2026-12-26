import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { PROPOSAL_GUIDELINES } from '../../data/proposalGuidelines';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';

interface LandingConfig {
  guidelineKey: 'books' | 'journals' | 'conference-proceedings';
  eyebrow: string;
  title: string;
  subtitle: string;
  canonicalPath: string;
  submitPath: string;
  submitLabel: string;
  formatsPublished: { name: string; summary: string }[];
  evaluationHighlights: string[];
}

const LANDING_CONFIGS: Record<LandingConfig['guidelineKey'], LandingConfig> = {
  books: {
    guidelineKey: 'books',
    eyebrow: 'Publish With Us · Books & Volumes',
    title: 'Publish Scholarly Books & Edited Volumes',
    subtitle:
      'Collaborate with commissioning editors to transform foundational research, graduate curricula, and authoritative syntheses into enduring print and digital volumes.',
    canonicalPath: '/publish-with-us/books',
    submitPath: '/submit-proposal/book',
    submitLabel: 'Submit Book Proposal',
    formatsPublished: [
      { name: 'Research Monographs', summary: 'Original single- or co-authored scholarly treatises advancing frontier inquiry.' },
      { name: 'Edited Volumes', summary: 'Curated multi-author thematic collections led by domain experts.' },
      { name: 'Graduate & Undergraduate Textbooks', summary: 'Pedagogical texts featuring derivations, case studies, and exercise sets.' },
      { name: 'Reference Works & Handbooks', summary: 'Comprehensive foundational companions supporting interdisciplinary laboratories.' },
    ],
    evaluationHighlights: [
      'Scholarly novelty and clear differentiation from existing competing monographs',
      'Cohesive chapter-by-chapter Table of Contents and realistic delivery timeline',
      'Qualified authorship or volume-editor track record',
      'Independent editorial screening and peer evaluation prior to contract offers',
    ],
  },
  journals: {
    guidelineKey: 'journals',
    eyebrow: 'Publish With Us · Scholarly Journals',
    title: 'Launch a New Journal or Transfer an Existing Title',
    subtitle:
      'Partner with our journals strategy team to build peer-reviewed periodicals backed by transparent governance, COPE-aligned ethics, and Open Access options.',
    canonicalPath: '/publish-with-us/journals',
    submitPath: '/submit-proposal/journal',
    submitLabel: 'Submit Journal Proposal',
    formatsPublished: [
      { name: 'New Scholarly Journals', summary: 'Emerging interdisciplinary periodicals addressing unmet community publication gaps.' },
      { name: 'Learned Society Journals', summary: 'Co-published flagship venues supporting society membership and conferences.' },
      { name: 'Institutional Periodicals', summary: 'University-sponsored open-access initiatives seeking structured editorial operations.' },
      { name: 'Journal Transfers & Partnerships', summary: 'Established titles migrating archival metadata and production workflows.' },
    ],
    evaluationHighlights: [
      'Unmet academic demand without artificial market saturation',
      'Committed Editor-in-Chief and geographically diverse Associate Editors',
      'Well-documented double- or single-anonymized review and COPE misconduct protocols',
      'No external indexing guarantees; multi-year sustainability reviewed carefully',
    ],
  },
  'conference-proceedings': {
    guidelineKey: 'conference-proceedings',
    eyebrow: 'Publish With Us · Conference Proceedings',
    title: 'Publish Peer-Reviewed Conference Proceedings',
    subtitle:
      'Establish transparent proceedings partnerships for international conferences, technical symposia, workshops, and recurring society meetings.',
    canonicalPath: '/publish-with-us/conference-proceedings',
    submitPath: '/submit-proposal/conference',
    submitLabel: 'Submit Conference Proposal',
    formatsPublished: [
      { name: 'International Conferences', summary: 'Flagship multi-track conferences enforcing rigorous double-blind TPC review.' },
      { name: 'Academic Symposia & Colloquia', summary: 'Focused specialized gatherings producing compact archival collections.' },
      { name: 'Technical Workshops', summary: 'Co-located or standalone domain workshops with curated short & full papers.' },
      { name: 'Recurring Conference Series', summary: 'Multi-year publication partnerships maintaining continuity across editions.' },
    ],
    evaluationHighlights: [
      'Verified organizing institutions and named General / Program / Publication Chairs',
      'Minimum 2 independent external reviewers per submission and documented plagiarism screening',
      'Organizer-supplied acceptance expectations (never fabricated by the platform)',
      'Independent post-acceptance quality audit; zero implied IEEE Xplore/SpringerLink/Scopus guarantee',
    ],
  },
};

function CategoryPublishingLanding({
  categoryKey,
}: {
  categoryKey: LandingConfig['guidelineKey'];
}) {
  const cfg = LANDING_CONFIGS[categoryKey];
  const guide = PROPOSAL_GUIDELINES[categoryKey];

  usePageSeo({
    title: `${cfg.title} | Xilvora Ink`,
    description: cfg.subtitle,
    canonicalPath: cfg.canonicalPath,
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow={cfg.eyebrow}
        badge="Commissioning Pathway"
        title={cfg.title}
        subtitle={cfg.subtitle}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: guide.title.replace(' Proposal Guidelines', '') },
        ]}
      >
        <Link
          to={`/proposal-guidelines/${categoryKey}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Read Category Guidelines</span>
        </Link>
        <Link
          to={cfg.submitPath}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
        >
          <span>{cfg.submitLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <h2 className="text-2xl font-bold text-ink">
            Supported Publication Formats
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {cfg.formatsPublished.map((fmt) => (
              <div
                key={fmt.name}
                className="ambient-card rounded-card border border-border bg-page p-6"
              >
                <h3 className="text-lg font-bold text-ink">{fmt.name}</h3>
                <p className="mt-2 font-editorial text-sm leading-relaxed text-charcoal">
                  {fmt.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-6 sm:p-7">
            <h2 className="text-xl font-bold text-ink">
              What Editors Look For
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-charcoal">
              {cfg.evaluationHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-border bg-page p-6 sm:p-7 shadow-ambient">
            <div className="flex items-center gap-2 text-ink">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold">Required Documents Overview</h2>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-charcoal">
              {guide.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-4">
              <Link
                to={cfg.submitPath}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-bold text-ink hover:bg-lime-hover"
              >
                <span>Start Proposal Wizard</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/publishing-guidelines"
                className="inline-flex min-h-[42px] items-center rounded-full border border-border px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
              >
                Download Templates
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

export function BookPublishingLandingPage() {
  return <CategoryPublishingLanding categoryKey="books" />;
}

export function JournalPublishingLandingPage() {
  return <CategoryPublishingLanding categoryKey="journals" />;
}

export function ConferencePublishingLandingPage() {
  return <CategoryPublishingLanding categoryKey="conference-proceedings" />;
}
