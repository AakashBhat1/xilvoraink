import { Link } from 'react-router-dom';
import { Calendar, FileUp } from 'lucide-react';
import type { SpecialIssue } from '../../types/publishing';
import { formatDeadline } from '../../utils/dates';

export interface SpecialIssueCardProps {
  specialIssue: SpecialIssue;
}

function getStatusClasses(status: SpecialIssue['status']): string {
  switch (status) {
    case 'Active':
      return 'border-success/40 bg-success/10 text-success';
    case 'Upcoming':
      return 'border-primary/40 bg-lightBlue text-primary';
    case 'Closed':
      return 'border-border bg-surface text-muted';
  }
}

export function SpecialIssueCard({ specialIssue }: SpecialIssueCardProps) {
  const isOpenForSubmission = specialIssue.status !== 'Closed';

  return (
    <article className="flex h-full min-w-0 flex-col justify-between rounded-card border border-border bg-page p-4 sm:p-5 transition-colors hover:border-secondary/60">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-editorial border px-2.5 py-0.5 text-xs font-semibold ${getStatusClasses(
              specialIssue.status,
            )}`}
          >
            {specialIssue.status}
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Deadline: {formatDeadline(specialIssue.submissionDeadline)}</span>
          </span>
        </div>

        <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy break-words">
          <Link
            to={`/special-issues/${specialIssue.slug}`}
            className="transition-colors hover:text-primary hover:underline"
          >
            {specialIssue.title}
          </Link>
        </h3>

        <p className="mt-1.5 text-xs text-muted">
          Host Journal:{' '}
          <Link
            to={`/journals/${specialIssue.journalSlug}`}
            className="font-semibold text-primary hover:underline"
          >
            {specialIssue.journalTitle}
          </Link>
        </p>

        <p className="mt-2 text-sm leading-relaxed text-ink line-clamp-3">
          {specialIssue.summary}
        </p>

        <p className="mt-2.5 text-xs text-ink">
          <span className="font-semibold text-muted">Guest Editors: </span>
          {specialIssue.guestEditors.map((editor, idx) => (
            <span key={editor.authorSlug}>
              {idx > 0 && ', '}
              <Link
                to={`/authors/${editor.authorSlug}`}
                className="font-medium hover:text-primary hover:underline"
              >
                {editor.name}
              </Link>
            </span>
          ))}
        </p>

        {specialIssue.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {specialIssue.topics.slice(0, 3).map((topic) => (
              <span
                key={topic}
                className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] text-ink"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <Link
          to={`/special-issues/${specialIssue.slug}`}
          className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-primary hover:underline"
        >
          View Special Issue →
        </Link>

        {isOpenForSubmission && (
          <Link
            to={`/submit?specialIssue=${specialIssue.slug}&journal=${specialIssue.journalSlug}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-secondary"
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            <span>Submit to Issue</span>
          </Link>
        )}
      </div>
    </article>
  );
}

export default SpecialIssueCard;
