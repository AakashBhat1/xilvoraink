import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useProposalStore } from '../../store/useProposalStore';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { ProposalTypeSelector } from '../../components/proposals/ProposalTypeSelector';
import { formatMoment } from '../../utils/dates';

export function SubmitProposalHubPage() {
  const bookDraft = useProposalStore((s) => s.bookDraft);
  const journalDraft = useProposalStore((s) => s.journalDraft);
  const conferenceDraft = useProposalStore((s) => s.conferenceDraft);

  usePageSeo({
    title: 'Submit a Publishing Proposal | Xilvora Ink',
    description:
      'Choose your scholarly publishing category—Book / Edited Volume, New Journal Launch, or Conference Proceedings—to begin a structured proposal.',
    canonicalPath: '/submit-proposal',
  });

  const activeDrafts = [
    bookDraft && {
      key: 'book',
      label: 'Book Proposal Draft',
      title: bookDraft.data.bookTitle || 'Untitled Book Draft',
      step: `Step ${bookDraft.step} of 9`,
      to: '/submit-proposal/book',
      updatedAt: bookDraft.updatedAt,
    },
    journalDraft && {
      key: 'journal',
      label: 'Journal Proposal Draft',
      title: journalDraft.data.proposedJournalTitle || 'Untitled Journal Draft',
      step: `Step ${journalDraft.step} of 9`,
      to: '/submit-proposal/journal',
      updatedAt: journalDraft.updatedAt,
    },
    conferenceDraft && {
      key: 'conference',
      label: 'Conference Proposal Draft',
      title: conferenceDraft.data.fullConferenceName || 'Untitled Conference Draft',
      step: `Step ${conferenceDraft.step} of 10`,
      to: '/submit-proposal/conference',
      updatedAt: conferenceDraft.updatedAt,
    },
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Proposal Intake Center"
        badge="Client-Side Demonstration"
        title="Submit a Publishing Proposal"
        subtitle="Select the dedicated submission workflow tailored to your academic book, new scholarly journal, or conference proceedings partnership."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Submit Proposal' },
        ]}
      >
        <Link
          to="/publishing-guidelines"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Guidelines &amp; Templates
        </Link>
        <Link
          to="/proposal-tracking"
          className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 py-2 text-sm font-bold text-page hover:bg-charcoal"
        >
          Track Existing Proposal
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {activeDrafts.length > 0 && (
          <section className="rounded-card border border-ink/20 bg-surface p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Saved Local Proposal Drafts ({activeDrafts.length})</span>
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {activeDrafts.map((d) => (
                <div
                  key={d.key}
                  className="flex flex-col justify-between rounded-card border border-border bg-page p-4"
                >
                  <div>
                    <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-ink">
                      {d.label} · {d.step}
                    </span>
                    <p className="mt-2 font-editorial text-base font-medium text-ink">
                      {d.title}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Saved {formatMoment(d.updatedAt)}
                    </p>
                  </div>
                  <Link
                    to={d.to}
                    className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-full bg-ink px-4 text-xs font-bold text-page hover:bg-charcoal"
                  >
                    Resume Draft →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <ProposalTypeSelector />

        <div className="rounded-card border border-border bg-surface p-5 text-xs leading-relaxed text-charcoal">
          Submission initiates editorial screening only and does not imply contractual acceptance, guaranteed timelines, or third-party indexing eligibility.
        </div>
      </div>
    </PageTransition>
  );
}

export default SubmitProposalHubPage;
