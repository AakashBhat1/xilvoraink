import { Link, useParams } from 'react-router-dom';
import { Award, Globe2, Mail, Users } from 'lucide-react';
import { findBySlug, useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { ErrorState } from '../components/common/ErrorState';
import { ScholarAvatarSvg } from '../components/common/EditorialMedia';

export function JournalEditorialBoardPage() {
  const [allPeople] = useCatalogues('people');
  const { slug = '' } = useParams<{ slug: string }>();
  const journal = useCatalogueRecord('journals', slug);

  usePageSeo({
    title: journal
      ? `Editorial Board — ${journal.title}`
      : 'Editorial Board Not Found',
    description: journal
      ? `Meet the Editor-in-Chief and Associate Editors overseeing peer review and ethical standards for ${journal.title}.`
      : 'The requested journal editorial board could not be found.',
    canonicalPath: `/journals/${slug}/editorial-board`,
    ogType: 'website',
  });

  if (!journal) {
    return (
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="Journal Not Found"
          message={`No journal editorial board matches "${slug}". Browse our A–Z journal directory.`}
          homeTo="/journals"
        />
      </div>
    );
  }

  const editorInChief = findBySlug(allPeople, journal.editorInChiefSlug);
  const boardMembers = journal.editorialBoardSlugs
    .map((memberSlug) => findBySlug(allPeople, memberSlug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const fallbackMembers =
    boardMembers.length > 0
      ? boardMembers
      : allPeople.filter(
          (p) =>
            p.slug !== editorInChief?.slug &&
            p.subjectSlugs.some((s) => journal.subjectSlugs.includes(s)),
        ).slice(0, 4);

  return (
    <div>
      <PageHeader
        eyebrow={`${journal.abbreviation} · Editorial Governance`}
        badge="Demonstration Roster"
        title={`Editorial Board — ${journal.title}`}
        subtitle="Academic editors guide double-blind peer review, ethical compliance, and methodological rigor across all submissions."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Journals', to: '/journals' },
          { label: journal.title, to: `/journals/${journal.slug}` },
          { label: 'Editorial Board' },
        ]}
      >
        <Link
          to={`/journals/${journal.slug}/issues`}
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink"
        >
          Browse Issues
        </Link>
        <Link
          to="/editors"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lime-hover"
        >
          Editor Guidelines
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Editor-in-Chief Spotlight */}
        {editorInChief && (
          <section aria-labelledby="eic-heading">
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
              <Award className="h-4 w-4 text-ink" aria-hidden="true" />
              <span id="eic-heading">Editor-in-Chief</span>
            </div>
            <article className="ambient-card rounded-card border border-border bg-surface p-6 sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-start">
                <ScholarAvatarSvg name={editorInChief.name} className="h-20 w-20" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                      {editorInChief.boardRole}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-page px-3 py-0.5 text-xs text-muted">
                      <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {editorInChief.country}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-ink">
                    {editorInChief.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-charcoal">
                    {editorInChief.roleTitle} · {editorInChief.affiliation}
                  </p>
                  <p className="mt-3 font-editorial text-base leading-relaxed text-charcoal">
                    {editorInChief.bio}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {editorInChief.researchInterests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-border bg-page px-3 py-1 text-xs font-medium text-ink"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted">
                    <span>ORCID: {editorInChief.orcidDemo}</span>
                    <Link
                      to={`/authors/${editorInChief.slug}`}
                      className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
                    >
                      View Full Researcher Profile →
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* Associate & Handling Editors */}
        <section aria-labelledby="board-members-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="board-members-heading"
              className="flex items-center gap-2 text-2xl font-bold text-ink"
            >
              <Users className="h-5 w-5 text-ink" aria-hidden="true" />
              <span>Associate & Handling Editors ({fallbackMembers.length})</span>
            </h2>
            <span className="rounded-full bg-surface-soft px-3.5 py-1 text-xs font-medium text-muted">
              Demonstration Board Roster
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {fallbackMembers.map((member) => (
              <article
                key={member.slug}
                className="ambient-card flex flex-col justify-between rounded-card border border-border bg-page p-6"
              >
                <div className="flex items-start gap-4">
                  <ScholarAvatarSvg name={member.name} className="h-14 w-14" />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                      {member.boardRole}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-ink">
                      <Link
                        to={`/authors/${member.slug}`}
                        className="hover:underline"
                      >
                        {member.name}
                      </Link>
                    </h3>
                    <p className="text-xs font-medium text-charcoal">
                      {member.roleTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {member.affiliation} · {member.country}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-charcoal">{member.bio}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
                  <span>{member.orcidDemo}</span>
                  <Link
                    to={`/authors/${member.slug}`}
                    className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
                  >
                    Profile →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Apply / Editorial Office CTA */}
        <section className="rounded-card bg-ink p-6 text-page sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-page">
                Interested in joining an editorial board or proposing a Special Issue?
              </h2>
              <p className="mt-2 text-sm text-dark-muted">
                Review our COPE-aligned editor charter or contact the {journal.abbreviation} editorial office desk via our demonstration contact portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/reviewers"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/25 px-5 py-2 text-sm font-medium text-page hover:border-lime hover:text-lime"
              >
                Peer Reviewer Guide
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact Editorial Office</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default JournalEditorialBoardPage;
