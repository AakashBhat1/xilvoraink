import { Link } from 'react-router-dom';
import {
  Award,
  Building,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

export function EditorsPortalPage() {
  const [allJournals, allSpecialIssues] = useCatalogues('journals', 'special-issues');
  usePageSeo({
    title: 'For Editors & Partner Societies — Governance & Special Issues',
    description:
      'Editorial governance charter, guest editor resources for proposing special issues, and society partnership programs at Xilvora Ink.',
    canonicalPath: '/editors',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Editorial Leadership"
        badge="Governance & Partner Programs"
        title="Editors & Partner Societies Portal"
        subtitle="Resources for Editors-in-Chief, Associate Editors, Guest Editors proposing thematic collections, and scholarly societies exploring cooperative publishing."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'For Editors' },
        ]}
      >
        <Link
          to="/editorial-board"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Editorial Board Directory
        </Link>
        <Link
          to="/contact"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Propose Special Issue (Demo)
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* Editorial Governance Charter */}
        <section aria-label="Editorial Board Governance Charter">
          <SectionHeading
            eyebrow="Editorial Independence"
            title="Editorial Governance & Board Responsibilities"
            description="Xilvora Ink separates commercial operations from peer-review decisions so editorial boards retain complete scholarly autonomy."
            className="mb-6"
          />

          <div className="grid gap-5 md:grid-cols-3">
            <article className="rounded-card border border-border bg-page p-5">
              <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Editorial Independence
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Acceptance and rejection decisions rest solely with the Editor-in-Chief and handling Associate Editors based on scientific rigor, originality, and ethical compliance.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <ClipboardCheck className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Fair Referee Selection
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Handling editors verify institutional non-overlap, avoid recent co-authors, and balance methodological and domain perspectives across at least two referee reports.
              </p>
            </article>

            <article className="rounded-card border border-border bg-page p-5">
              <Award className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-navy">
                Term Stewardship & Mentorship
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Board members serve renewable demonstration terms and mentor early-career researchers through structured co-review and guest-editing initiatives.
              </p>
            </article>
          </div>
        </section>

        {/* Guest Editors & Special Issue Proposals */}
        <section
          aria-labelledby="guest-editor-heading"
          className="grid gap-6 rounded-card border border-border bg-surface p-5 sm:p-7 lg:grid-cols-[1.4fr_1fr]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Guest Editorial Workflow
            </p>
            <h2
              id="guest-editor-heading"
              className="mt-1 flex items-center gap-2 font-serif text-xl font-bold text-navy sm:text-2xl"
            >
              <FilePlus2 className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>Proposing &amp; Managing a Special Issue</span>
            </h2>
            <p className="mt-2.5 font-editorial text-base leading-relaxed text-ink">
              Guest editors curate focused collections bridging emerging subfields—currently{' '}
              <strong>{allSpecialIssues.length} thematic collections</strong> are modeled across our{' '}
              <strong>{allJournals.length} demonstration journals</strong>.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-ink">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Define a 300-word scope statement, 4–6 target topics, and realistic submission timeline.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Coordinate 2–3 geographically diverse co-guest editors with clear COI recusal protocols.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Ensure every accepted Special Issue manuscript receives identical peer-review scrutiny as regular issues.</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-editorial border border-border bg-page p-5">
            <div>
              <h3 className="font-serif text-lg font-bold text-navy">
                Quick Editorial Links
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    to="/special-issues"
                    className="font-semibold text-primary hover:underline"
                  >
                    Browse Active Special Issues →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/call-for-papers"
                    className="font-semibold text-primary hover:underline"
                  >
                    View Open Calls for Papers →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/publication-ethics"
                    className="font-semibold text-primary hover:underline"
                  >
                    Read Publication Ethics Charter →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/peer-review"
                    className="font-semibold text-primary hover:underline"
                  >
                    Inspect Peer Review Lifecycle →
                  </Link>
                </li>
              </ul>
            </div>
            <div className="mt-5 border-t border-border pt-4">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
              >
                Submit Proposal Inquiry (Demo)
              </Link>
            </div>
          </div>
        </section>

        {/* For Societies & Partner Editorial Programs (#societies target) */}
        <section
          id="societies"
          aria-labelledby="societies-heading"
          className="scroll-mt-28 rounded-card border border-navy/20 bg-page p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-2 text-primary">
            <Building className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">
              For Societies &amp; Partner Editorial Programs
            </span>
          </div>
          <h2
            id="societies-heading"
            className="mt-2 font-serif text-2xl font-bold text-navy"
          >
            Society Publishing &amp; Conference Proceedings Partnerships
          </h2>
          <p className="mt-3 max-w-3xl font-editorial text-base leading-relaxed text-ink">
            Learned societies, university departments, and international symposium committees partner with Xilvora Ink to launch Diamond or Gold Open Access journals, publish peer-reviewed conference proceedings, and sustain full editorial ownership.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-editorial border border-border bg-surface p-4">
              <Users className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-2 font-serif text-base font-bold text-navy">
                Society Title Ownership
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                Partner societies retain title governance, editorial board appointment authority, and member access privileges.
              </p>
            </div>
            <div className="rounded-editorial border border-border bg-surface p-4">
              <FilePlus2 className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-2 font-serif text-base font-bold text-navy">
                Conference Proceedings Series
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                Rapid structured production for symposium volumes with Sample DOI/ISBN assignment and track-level paper indexing.
              </p>
            </div>
            <div className="rounded-editorial border border-border bg-surface p-4">
              <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-2 font-serif text-base font-bold text-navy">
                MARC21 &amp; KBART Distribution
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                Every society journal and proceedings volume integrates into institutional discovery feeds via the Librarian Hub.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/proceedings"
              className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-surface px-4 py-2 text-sm font-semibold text-navy hover:border-primary hover:text-primary"
            >
              Browse Proceedings Catalog
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-editorial bg-navy px-5 py-2 text-sm font-semibold text-white hover:bg-primary"
            >
              Contact Society Partnerships (Demo)
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default EditorsPortalPage;
