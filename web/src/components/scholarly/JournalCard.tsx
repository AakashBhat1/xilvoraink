import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { findBySlug, useCatalogues } from '../../api/catalogue';
import type { Journal } from '../../types/publishing';
import { JournalCoverSvg } from '../common/EditorialMedia';

export interface JournalCardProps {
  journal: Journal;
  layout?: 'grid' | 'row';
}

function getAccessBadgeClasses(accessModel: Journal['accessModel']): string {
  switch (accessModel) {
    case 'Open Access':
      return 'bg-lime text-ink font-bold';
    case 'Hybrid OA':
      return 'bg-surface border border-border text-ink font-medium';
    default:
      return 'bg-surface text-muted font-medium';
  }
}

export function JournalCard({ journal, layout = 'grid' }: JournalCardProps) {
  const [allSubjects] = useCatalogues('subjects');
  const isRow = layout === 'row';
  const primarySubject = findBySlug(allSubjects, journal.subjectSlugs[0]);

  return (
    <article
      className={`group min-w-0 rounded-card border border-border bg-page shadow-ambient transition-colors hover:border-ink ${
        isRow
          ? 'flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-start'
          : 'flex h-full flex-col justify-between p-6'
      }`}
    >
      <div
        className={
          isRow
            ? 'flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start'
            : 'flex min-w-0 flex-1 flex-col gap-4'
        }
      >
        <Link
          to={`/journals/${journal.slug}`}
          className={`block shrink-0 overflow-hidden rounded-cover border border-border transition-transform duration-300 group-hover:scale-[1.01] ${
            isRow ? 'h-36 w-[104px]' : 'h-24 w-[72px]'
          }`}
          aria-label={`View ${journal.title}`}
        >
          <JournalCoverSvg
            title={journal.title}
            abbreviation={journal.abbreviation}
            tone={journal.coverTone}
            className="h-full w-full"
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] ${getAccessBadgeClasses(
                journal.accessModel,
              )}`}
            >
              {journal.accessModel}
            </span>
            {primarySubject && (
              <Link
                to={`/subjects/${primarySubject.slug}`}
                className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-charcoal transition-colors hover:bg-lime hover:text-ink"
              >
                {primarySubject.name}
              </Link>
            )}
            <span className="text-[11px] font-medium text-muted">
              {journal.publicationType}
            </span>
          </div>

          <div>
            <h3 className="font-editorial text-[21px] font-medium leading-[27px] tracking-[-0.01em] text-ink break-words">
              <Link
                to={`/journals/${journal.slug}`}
                className="decoration-lime decoration-2 underline-offset-4 hover:underline"
              >
                {journal.title}
              </Link>
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {journal.abbreviation} · {journal.frequency} · Est. {journal.foundedYear}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-charcoal line-clamp-2">
            {journal.description}
          </p>

          <dl
            className={`grid gap-x-4 gap-y-2.5 border-t border-border pt-3 text-xs ${
              isRow ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'
            }`}
          >
            <div>
              <dt className="text-[11px] text-muted">Online ISSN (Demo)</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {journal.sampleIssnOnline}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">First Decision (Demo)</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1 font-bold text-ink">
                <Clock className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                <span>{journal.metrics.firstDecisionDays} days</span>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Acceptance Rate</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {journal.metrics.acceptanceRateLabel}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Impact Factor</dt>
              <dd className="mt-0.5 text-muted">
                {journal.metrics.impactFactorStatus}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div
        className={`flex flex-wrap items-center gap-2.5 pt-4 ${
          isRow
            ? 'border-t border-border md:w-44 md:shrink-0 md:flex-col md:items-stretch md:border-l md:border-t-0 md:pl-5 md:pt-0'
            : 'mt-4 justify-between border-t border-border'
        }`}
      >
        <Link
          to={`/journals/${journal.slug}`}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-lime px-4 text-xs font-bold text-ink transition-colors hover:bg-lime-hover ${
            isRow ? 'w-full' : ''
          }`}
        >
          <span>View showcase</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to={`/submit?journal=${journal.slug}`}
          className={`inline-flex min-h-[38px] items-center justify-center rounded-full border border-ink px-4 text-xs font-bold text-ink transition-colors hover:bg-surface ${
            isRow ? 'w-full' : ''
          }`}
        >
          Submit Paper
        </Link>
        {isRow && (
          <Link
            to={`/journals/${journal.slug}/issues`}
            className="mt-0.5 text-center text-xs font-medium text-muted hover:text-ink hover:underline"
          >
            Volumes &amp; Issues →
          </Link>
        )}
      </div>
    </article>
  );
}

export default JournalCard;
