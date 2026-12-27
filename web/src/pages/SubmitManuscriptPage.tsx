import { Link, useSearchParams } from 'react-router-dom';
import { BookOpenCheck, Info } from 'lucide-react';
import { findBySlug, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { SubmissionForm } from '../components/forms/SubmissionForm';

export function SubmitManuscriptPage() {
  const [allJournals, allSpecialIssues] = useCatalogues('journals', 'special-issues');
  const [searchParams] = useSearchParams();
  const journalParam = searchParams.get('journal') ?? undefined;
  const specialIssueParam = searchParams.get('specialIssue') ?? undefined;

  const matchedJournal = journalParam ? findBySlug(allJournals, journalParam) : undefined;
  const matchedIssue = specialIssueParam
    ? findBySlug(allSpecialIssues, specialIssueParam)
    : undefined;

  usePageSeo({
    title: 'Submit Manuscript (Frontend Demonstration)',
    description:
      'Multi-section scholarly manuscript submission demonstration with journal/special-issue preselection, local file metadata inspection, validation, and preview.',
    canonicalPath: '/submit',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Author Submission Portal"
        badge="Frontend Demonstration Only"
        title="Submit a Manuscript"
        subtitle="Complete the structured submission workflow below. All validation, file metadata checks, and reference IDs run locally in your browser."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'For Authors', to: '/authors' },
          { label: 'Submit Manuscript' },
        ]}
      >
        <Link
          to="/authors/guidelines"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          <span>Author Guidelines</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          {(matchedJournal || matchedIssue) && (
            <div className="flex items-start gap-2.5 rounded-card border border-primary/30 bg-lightBlue p-4 text-sm text-navy">
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Preselected Venue Loaded from URL</p>
                <p className="mt-0.5 text-xs text-ink">
                  {matchedJournal && (
                    <span>
                      Target Journal: <strong>{matchedJournal.title}</strong>.{' '}
                    </span>
                  )}
                  {matchedIssue && (
                    <span>
                      Special Issue: <strong>{matchedIssue.title}</strong>.
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}

          {allJournals.length > 0 ? (
            <SubmissionForm
              preselectedJournalSlug={journalParam}
              preselectedSpecialIssueSlug={specialIssueParam}
            />
          ) : (
            <EmptyState
              title="No journals are open for submission"
              description="Journals will appear here once they are published in the catalogue."
              actionLabel="Contact the Editorial Office"
              actionTo="/contact"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmitManuscriptPage;
