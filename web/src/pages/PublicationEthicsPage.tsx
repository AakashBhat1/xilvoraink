import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  FileSearch,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

export function PublicationEthicsPage() {
  usePageSeo({
    title: 'Publication Ethics & Research Integrity Charter',
    description:
      'Xilvora Ink research integrity standards covering authorship accountability, AI-assisted tool disclosure, plagiarism & image screening, conflicts of interest, and post-publication corrections.',
    canonicalPath: '/publication-ethics',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Research Integrity"
        badge="Demonstration Governance Charter"
        title="Publication Ethics & Integrity Standards"
        subtitle="Safeguarding the reliability of the scholarly record through clear authorship accountability, rigorous screening, conflict transparency, and post-publication stewardship."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Open Access & Ethics', to: '/open-access' },
          { label: 'Publication Ethics' },
        ]}
      >
        <Link
          to="/peer-review"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Peer Review Standards
        </Link>
        <Link
          to="/contact"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Report an Integrity Concern
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Core Pillars */}
        <section aria-label="Core Ethics Pillars">
          <SectionHeading
            eyebrow="Charter Pillars"
            title="Five Pillars of Scholarly Integrity"
            description="Every journal and conference proceedings volume in the Xilvora Ink demonstration catalog follows these core ethical commitments."
            className="mb-6"
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-card border border-border bg-page p-5">
              <Users className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Authorship & Contributor Roles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Authorship requires substantial intellectual contribution to conception, design, acquisition, analysis, or drafting, plus final approval and shared accountability. Gift, guest, and ghost authorship are prohibited.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <Bot className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                AI-Assisted Tools Disclosure
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Large language models and generative systems cannot be credited as authors. Authors must transparently disclose any use of generative AI for copyediting, translation, or code scaffolding in a dedicated declaration.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <FileSearch className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Plagiarism & Image Screening
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Submitted manuscripts undergo textual similarity verification, citation-integrity checks, and figure inspection to detect undisclosed duplication, splicing, or fabricated spectra.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <Scale className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Conflicts of Interest (COI)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Authors, peer reviewers, and handling editors must declare financial grants, advisory board seats, patents, or personal collaborations that could reasonably influence judgment.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Human & Biosafety Oversight
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Clinical, behavioral, and dual-use research manuscripts must document institutional ethics approval, informed consent procedures, and responsible deployment safeguards.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <AlertTriangle className="h-6 w-6 text-warning" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                No Dual Submission
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Manuscripts under consideration at a Xilvora Ink venue may not be simultaneously submitted elsewhere. Prior non-commercial preprints are permitted when disclosed at submission.
              </p>
            </article>
          </div>
        </section>

        {/* Post-Publication Corrections & Retractions */}
        <section
          aria-labelledby="corrections-heading"
          className="rounded-card border border-border bg-surface p-5 sm:p-7"
        >
          <h2
            id="corrections-heading"
            className="font-serif text-xl font-bold text-navy sm:text-2xl"
          >
            Post-Publication Corrections, Expressions of Concern &amp; Retractions
          </h2>
          <p className="mt-2 font-editorial text-base leading-relaxed text-ink">
            Maintaining a trustworthy scholarly record continues after publication. When substantive errors or integrity concerns arise, editorial boards apply transparent corrective notices linked bidirectionally to the original Sample DOI:
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-editorial border border-border bg-page p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                Correction (Erratum / Corrigendum)
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                Issued for honest author or production errors (e.g., typo in an equation, mislabeled figure legend) that do not invalidate primary conclusions.
              </p>
            </div>
            <div className="rounded-editorial border border-border bg-page p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-warning">
                Editorial Expression of Concern
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                Published while an institutional investigation or statistical audit is underway to alert readers promptly without prejudging the outcome.
              </p>
            </div>
            <div className="rounded-editorial border border-border bg-page p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-error">
                Retraction Notice
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                Issued when findings are unreliable due to major analytical flaws, data fabrication, or severe plagiarism; the original record remains watermarked with the retraction rationale.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PublicationEthicsPage;
