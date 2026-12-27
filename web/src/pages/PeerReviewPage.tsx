import { Link } from 'react-router-dom';
import { Clock, Eye, Info, Scale, ShieldCheck } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

const REVIEW_STAGES = [
  {
    stage: 'Stage 1',
    title: 'Initial Editorial & Integrity Screening',
    detail:
      'Managing editors verify scope alignment, formatting completeness, ethics/AI declarations, and artifact availability.',
  },
  {
    stage: 'Stage 2',
    title: 'Handling Editor Assignment',
    detail:
      'An Associate Editor or Editor-in-Chief with domain expertise screens for conflicts of interest and invites 2–3 independent referees.',
  },
  {
    stage: 'Stage 3',
    title: 'Independent Peer Evaluation',
    detail:
      'Referees evaluate theoretical soundness, experimental controls, statistical calibration, clarity, and limitations.',
  },
  {
    stage: 'Stage 4',
    title: 'Editorial Decision & Revision',
    detail:
      'Editors synthesize referee reports into Accept, Minor/Major Revision, or Reject decisions with actionable author guidance.',
  },
  {
    stage: 'Stage 5',
    title: 'Post-Acceptance Proofing & Publication',
    detail:
      'Accepted works undergo copyediting, JATS/XML structuring, Sample DOI assignment, and optional transparent review summary publication.',
  },
];

export function PeerReviewPage() {
  const [allJournals] = useCatalogues('journals');
  usePageSeo({
    title: 'Peer Review Process, Models & Appeals',
    description:
      'Understand Xilvora Ink’s 5-stage peer review workflow, single-blind, double-blind, and transparent review options, reviewer ethics, and simulated turnaround benchmarks.',
    canonicalPath: '/peer-review',
    ogType: 'website',
  });

  const avgFirstDecisionDays = Math.round(
    allJournals.reduce((acc, j) => acc + j.metrics.firstDecisionDays, 0) /
      Math.max(1, allJournals.length),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Editorial Evaluation"
        badge="Simulated Metrics (Demo)"
        title="Peer Review Standards & Lifecycle"
        subtitle="Constructive, conflict-free, and methodologically rigorous peer evaluation across journals, monographs, and conference proceedings."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Peer Review' },
        ]}
      >
        <Link
          to="/reviewers"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          For Reviewers
        </Link>
        <Link
          to="/submit"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Submit Manuscript (Demo)
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* 5-Stage Evaluation Lifecycle */}
        <section aria-label="Editorial Evaluation Lifecycle">
          <SectionHeading
            eyebrow="Workflow"
            title="Five-Stage Editorial Evaluation Lifecycle"
            className="mb-6"
          />

          <ol className="grid gap-4 md:grid-cols-5">
            {REVIEW_STAGES.map((item) => (
              <li
                key={item.stage}
                className="rounded-card border border-border bg-page p-4"
              >
                <span className="inline-block rounded-editorial bg-lightBlue px-2 py-0.5 font-mono text-xs font-bold text-primary">
                  {item.stage}
                </span>
                <h3 className="mt-2.5 font-serif text-base font-bold text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Review Models */}
        <section aria-label="Peer Review Models">
          <SectionHeading
            eyebrow="Review Options"
            title="Double-Blind, Single-Blind & Transparent Review Options"
            className="mb-6"
          />
          <div className="grid gap-5 md:grid-cols-3">
            <article className="rounded-card border border-border bg-page p-5">
              <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Double-Blind Peer Review
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Author identities are concealed from reviewers and reviewer identities are concealed from authors, minimizing institutional or seniority bias.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <Eye className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Single-Blind Peer Review
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Used in specialized artifact-evaluation tracks where public repository histories are inspected alongside anonymized referee identities.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <Scale className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Opt-In Transparent Review
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Where mutually agreed by authors and referees upon acceptance, anonymized decision summaries and referee comments are published alongside the article.
              </p>
            </article>
          </div>
        </section>

        {/* Simulated Turnaround Overview & Appeals */}
        <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy">
                <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>Simulated Turnaround Benchmarks (Demo)</span>
              </h2>
              <span className="rounded-editorial border border-primary/25 bg-lightBlue px-2.5 py-0.5 text-xs font-semibold text-navy">
                Avg {avgFirstDecisionDays} days (Simulated)
              </span>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-editorial border border-border bg-white p-3 text-xs text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p>
                All turnaround timelines and acceptance labels below are{' '}
                <strong>Simulated Editorial Metrics (Demo)</strong> derived from the central demonstration journal dataset.
              </p>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Simulated journal turnaround benchmarks"
              className="scholarly-table-container mt-4 rounded-editorial border border-border bg-white"
            >
              <table className="w-full text-left text-xs sm:text-sm">
                <caption className="sr-only">
                  Simulated first decision days across Xilvora Ink demonstration journals
                </caption>
                <thead className="bg-surface text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">
                      Journal
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Simulated First Decision
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Simulated Rate Label
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {allJournals.slice(0, 6).map((journal) => (
                    <tr key={journal.id}>
                      <th scope="row" className="px-4 py-2.5 font-medium text-navy">
                        <Link
                          to={`/journals/${journal.slug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {journal.title}
                        </Link>
                      </th>
                      <td data-label="Simulated First Decision" className="px-4 py-2.5">
                        {journal.metrics.firstDecisionDays} days (Simulated)
                      </td>
                      <td data-label="Simulated Rate Label" className="px-4 py-2.5 text-muted">
                        {journal.metrics.acceptanceRateLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-card border border-border bg-page p-5 sm:p-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-navy">
                Reviewer Ethics &amp; Editorial Appeals
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                Referees treat unpublished manuscripts as strictly confidential, decline invitations when conflicts exist, and provide objective, non-personal technical critiques.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                <strong>Appeals Procedure:</strong> Authors who believe a rejection rested on a factual or methodological misunderstanding may submit a reasoned appeal to the Editor-in-Chief via the editorial contact desk, triggering review by an independent board member.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-border pt-4">
              <Link
                to="/reviewers"
                className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-secondary"
              >
                Visit Reviewers Portal
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center rounded-editorial border border-border px-4 py-2 text-xs font-semibold text-primary hover:border-primary hover:bg-lightBlue"
              >
                Contact Editorial Desk
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PeerReviewPage;
