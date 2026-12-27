import { Link } from 'react-router-dom';
import { Award, Building2 } from 'lucide-react';
import { findBySlug, useCatalogues } from '../../api/catalogue';
import type { ResearcherProfile } from '../../types/publishing';
import { ScholarAvatarSvg } from '../common/EditorialMedia';

export interface EditorialProfileCardProps {
  profile: ResearcherProfile;
  journalTitle?: string;
}

export function EditorialProfileCard({
  profile,
  journalTitle,
}: EditorialProfileCardProps) {
  const [allJournals, allSubjects] = useCatalogues('journals', 'subjects');
  const primaryJournalSlug = profile.journalSlugs[0];
  const resolvedJournal = primaryJournalSlug
    ? findBySlug(allJournals, primaryJournalSlug)
    : undefined;
  const displayJournalTitle = journalTitle ?? resolvedJournal?.title;

  return (
    <article className="flex h-full min-w-0 flex-col justify-between rounded-card border border-border bg-page p-4 sm:p-5 transition-colors hover:border-secondary/60">
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          {profile.boardRole && (
            <span className="inline-flex items-center gap-1 rounded-editorial border border-primary/30 bg-lightBlue px-2.5 py-0.5 text-xs font-semibold text-primary">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.boardRole}</span>
            </span>
          )}
          <span className="text-[11px] font-medium text-muted">
            {profile.country}
          </span>
        </div>

        <div className="mt-3 flex min-w-0 items-start gap-3.5">
          <Link
            to={`/authors/${profile.slug}`}
            className="block h-14 w-14 shrink-0"
            aria-label={`View editorial profile for ${profile.name}`}
          >
            <ScholarAvatarSvg
              name={profile.name}
              tone="blue"
              className="h-14 w-14"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <h3 className="font-serif text-lg font-bold leading-snug text-navy break-words">
              <Link
                to={`/authors/${profile.slug}`}
                className="transition-colors hover:text-primary hover:underline"
              >
                {profile.name}
              </Link>
            </h3>
            <p className="mt-0.5 flex min-w-0 items-start gap-1.5 text-xs text-muted">
              <Building2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{profile.affiliation}</span>
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink line-clamp-3">
          {profile.bio}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {profile.subjectSlugs.map((slug) => {
            const subject = findBySlug(allSubjects, slug);
            return (
              <Link
                key={slug}
                to={`/subjects/${slug}`}
                className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink transition-colors hover:border-primary hover:bg-lightBlue hover:text-primary"
              >
                {subject?.name ?? slug}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        {primaryJournalSlug && displayJournalTitle ? (
          <Link
            to={`/journals/${primaryJournalSlug}`}
            className="inline-flex min-h-[44px] min-w-0 flex-1 items-center text-xs font-medium text-muted hover:text-primary hover:underline"
          >
            <span className="block truncate">{displayJournalTitle}</span>
          </Link>
        ) : (
          <span className="text-xs text-muted">Editorial Board (Demo)</span>
        )}

        <Link
          to={`/authors/${profile.slug}`}
          className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-semibold text-primary hover:underline"
        >
          Profile →
        </Link>
      </div>
    </article>
  );
}

export default EditorialProfileCard;
