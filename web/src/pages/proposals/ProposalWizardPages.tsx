import { Link } from 'react-router-dom';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { BookProposalForm } from '../../components/proposals/BookProposalForm';
import { JournalProposalForm } from '../../components/proposals/JournalProposalForm';
import { ConferenceProposalForm } from '../../components/proposals/ConferenceProposalForm';

export function BookProposalPage() {
  usePageSeo({
    title: 'Submit Book or Edited Volume Proposal | Xilvora Ink',
    description:
      'Complete the 9-step scholarly book proposal submission including contributors, Table of Contents, market analysis, and sample chapters.',
    canonicalPath: '/submit-proposal/book',
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Books Commissioning Portal"
        badge="9-Step Proposal"
        title="Submit a Book Proposal"
        subtitle="For Research Monographs, Edited Volumes, Textbooks, Reference Works, and Professional Handbooks."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Submit Book Proposal' },
        ]}
      >
        <Link
          to="/proposal-guidelines/books"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Book Proposal Guidelines
        </Link>
      </PageHeader>
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <BookProposalForm />
      </div>
    </PageTransition>
  );
}

export function JournalProposalPage() {
  usePageSeo({
    title: 'Submit New Journal Launch or Transfer Proposal | Xilvora Ink',
    description:
      'Propose a new scholarly journal or publishing partnership with Aims & Scope, Editorial Board roster, peer-review model, and operational plan.',
    canonicalPath: '/submit-proposal/journal',
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Journals Portfolio & Strategy Portal"
        badge="9-Step Dossier"
        title="Launch or Transfer a Journal"
        subtitle="Designed for Editors-in-Chief, scholarly societies, and research institutions establishing sustainable peer-reviewed titles."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Submit Journal Proposal' },
        ]}
      >
        <Link
          to="/proposal-guidelines/journals"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Journal Proposal Guidelines
        </Link>
      </PageHeader>
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <JournalProposalForm />
      </div>
    </PageTransition>
  );
}

export function ConferenceProposalPage() {
  usePageSeo({
    title: 'Submit Conference Proceedings Partnership Proposal | Xilvora Ink',
    description:
      'Submit a 10-step conference proceedings publication partnership proposal covering committees, tracks, peer review rigor, and quality controls.',
    canonicalPath: '/submit-proposal/conference',
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Conference Proceedings Partnerships"
        badge="10-Step Dossier"
        title="Publish Conference Proceedings"
        subtitle="For General Chairs, Program Chairs, and societies seeking rigorous proceedings evaluation for academic conferences and symposia."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publish With Us', to: '/publish-with-us' },
          { label: 'Submit Conference Proposal' },
        ]}
      >
        <Link
          to="/proposal-guidelines/conference-proceedings"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Proceedings Guidelines
        </Link>
      </PageHeader>
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <ConferenceProposalForm />
      </div>
    </PageTransition>
  );
}
