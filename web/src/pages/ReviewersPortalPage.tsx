import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckSquare, ShieldAlert, UserCheck } from 'lucide-react';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

const REVIEW_CHECKLIST_ITEMS = [
  {
    id: 'scope',
    label: 'Scope & Contribution',
    detail:
      'Does the manuscript state a clear research question and advance scholarly knowledge within the journal’s aims?',
  },
  {
    id: 'methods',
    label: 'Methodological Rigor & Controls',
    detail:
      'Are experimental baselines, mathematical proofs, or qualitative protocols sound, transparent, and properly controlled?',
  },
  {
    id: 'artifacts',
    label: 'Data, Code & Reproducibility',
    detail:
      'Are data availability statements, statistical assumptions, and synthetic vs. empirical boundaries clearly documented?',
  },
  {
    id: 'clarity',
    label: 'Clarity of Figures, Tables & Prose',
    detail:
      'Do figures and tables accurately reflect the reported results without selective cropping or unsupported extrapolation?',
  },
  {
    id: 'ethics',
    label: 'Ethics, COI & AI Disclosure',
    detail:
      'Are ethics approvals, conflicts of interest, and any generative AI assistance properly declared?',
  },
  {
    id: 'tone',
    label: 'Constructive & Courteous Tone',
    detail:
      'Are all criticisms focused on the scholarship rather than personal attributes, with actionable suggestions for revision?',
  },
];

export function ReviewersPortalPage() {
  usePageSeo({
    title: 'For Reviewers — Guidelines, Checklist & Recognition',
    description:
      'Peer reviewer guidelines, 6-point evaluation checklist, confidentiality & conflict-of-interest standards, and early-career co-review mentorship at Xilvora Ink.',
    canonicalPath: '/reviewers',
    ogType: 'website',
  });

  const [checkedIds, setCheckedIds] = useState<string[]>(['scope', 'methods']);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Peer Review Community"
        badge="Reviewer Resources"
        title="For Peer Reviewers"
        subtitle="Structured evaluation criteria, ethical confidentiality standards, and recognition pathways supporting fair and constructive scholarly refereeing."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'For Reviewers' },
        ]}
      >
        <Link
          to="/peer-review"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Peer Review Process
        </Link>
        <Link
          to="/publication-ethics"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Ethics Charter
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Interactive Reviewer Evaluation Checklist */}
        <section aria-label="Peer Reviewer Evaluation Checklist">
          <SectionHeading
            eyebrow="Evaluation Rubric"
            title="Six-Point Manuscript Assessment Checklist"
            description={`Use this interactive self-check rubric when drafting a constructive referee report (${checkedIds.length}/${REVIEW_CHECKLIST_ITEMS.length} reviewed).`}
            className="mb-6"
          />

          <div className="grid gap-4 md:grid-cols-2">
            {REVIEW_CHECKLIST_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors ${
                    checked
                      ? 'border-primary bg-lightBlue/60'
                      : 'border-border bg-page hover:border-secondary/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(item.id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-primary"
                  />
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-navy">
                      <CheckSquare
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-ink">
                      {item.detail}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Ethical Obligations & Recognition */}
        <section className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-card border border-border bg-page p-5">
            <ShieldAlert className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-lg font-bold text-navy">
              Confidentiality &amp; AI Prohibition
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Unpublished manuscripts are confidential privileged communications. Reviewers must not upload manuscript text or figures into external generative AI services or share files without editorial permission.
            </p>
          </article>

          <article className="rounded-card border border-border bg-page p-5">
            <UserCheck className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-lg font-bold text-navy">
              Early-Career Co-Review
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Senior referees may involve doctoral or postdoctoral mentees as co-reviewers with prior handling-editor approval, ensuring formal credit is recorded for both contributors.
            </p>
          </article>

          <article className="rounded-card border border-border bg-page p-5">
            <Award className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-lg font-bold text-navy">
              Reviewer Recognition (Demo)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Xilvora Ink models annual reviewer acknowledgment lists, verifiable service certificates, and opt-in publication of signed or anonymized review summaries.
            </p>
          </article>
        </section>

        <section className="flex flex-col items-start justify-between gap-4 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-bold text-navy">
              Interested in joining a journal&apos;s reviewer pool?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Send a demonstration reviewer profile note via our Contact desk or explore active journal editorial boards.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/editorial-board"
              className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
            >
              View Editorial Boards
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
            >
              Volunteer Inquiry (Demo)
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ReviewersPortalPage;
