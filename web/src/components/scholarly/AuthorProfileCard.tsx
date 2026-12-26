import { Link } from 'react-router-dom';
import { Building2, MapPin } from 'lucide-react';
import type { ResearcherProfile } from '../../types/publishing';
import { ScholarAvatarSvg } from '../common/EditorialMedia';

export interface AuthorProfileCardProps {
  profile: ResearcherProfile;
}

export function AuthorProfileCard({ profile }: AuthorProfileCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col justify-between rounded-card border border-border bg-page p-4 sm:p-5 transition-colors hover:border-secondary/60">
      <div className="min-w-0">
        <div className="flex min-w-0 items-start gap-3.5">
          <Link
            to={`/authors/${profile.slug}`}
            className="block h-14 w-14 shrink-0"
            aria-label={`View profile for ${profile.name}`}
          >
            <ScholarAvatarSvg
              name={profile.name}
              tone="navy"
              className="h-14 w-14"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <h3 className="font-serif text-lg font-bold leading-snug text-navy">
              <Link
                to={`/authors/${profile.slug}`}
                className="transition-colors hover:text-primary hover:underline"
              >
                {profile.name}
              </Link>
            </h3>
            <p className="mt-0.5 text-xs font-medium text-ink">
              {profile.roleTitle}
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-1 text-xs text-muted">
          <p className="flex min-w-0 items-start gap-1.5">
            <Building2
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="min-w-0 break-words">{profile.affiliation}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{profile.country}</span>
          </p>
          <p className="break-words">
            <span className="font-semibold text-ink">Sample ORCID (Demo):</span>{' '}
            <code className="font-mono text-navy break-all">{profile.orcidDemo}</code>
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {profile.researchInterests.slice(0, 4).map((interest) => (
            <span
              key={interest}
              className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="text-xs text-muted">
          <span className="font-semibold text-navy">
            {profile.metricsDemo.publicationsCount}
          </span>{' '}
          pubs ·{' '}
          <span className="font-semibold text-navy">
            {profile.metricsDemo.citationsCount.toLocaleString('en-US')}
          </span>{' '}
          cit. (Simulated Demo)
        </div>

        <Link
          to={`/authors/${profile.slug}`}
          className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-primary hover:underline"
        >
          View Profile →
        </Link>
      </div>
    </article>
  );
}

export default AuthorProfileCard;
