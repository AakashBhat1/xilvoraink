import { Link, useParams } from 'react-router-dom';
import { Award, BookOpen, Building2, Info, MapPin } from 'lucide-react';
import { getProfileBySlug } from '../data/profiles';
import { ARTICLES } from '../data/articles';
import { BOOKS, BOOK_CHAPTERS } from '../data/books';
import { JOURNALS } from '../data/journals';
import { PROCEEDINGS } from '../data/proceedings';
import { getSubjectBySlug } from '../data/subjects';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';
import { ErrorState } from '../components/common/ErrorState';
import { ScholarAvatarSvg } from '../components/common/EditorialMedia';
import { ArticleCard } from '../components/scholarly/ArticleCard';
import { BookCard } from '../components/scholarly/BookCard';
import { ChapterCard } from '../components/scholarly/ChapterCard';

export function AuthorProfilePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const profile = getProfileBySlug(slug);

  usePageSeo({
    title: profile
      ? `${profile.name} — Researcher Profile (Demo)`
      : 'Researcher Profile Not Found',
    description: profile
      ? `${profile.roleTitle} at ${profile.affiliation}. View demonstration research interests, editorial roles, and catalog publications.`
      : 'The requested researcher profile could not be found in the Xilvora Ink demonstration catalog.',
    canonicalPath: profile ? `/authors/${profile.slug}` : `/authors/${slug}`,
    ogType: 'profile',
  });

  if (!profile) {
    return (
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Researcher Profile Not Found"
          message={`No demonstration researcher profile matches "${slug}". Browse the Editorial Board directory or search our catalog.`}
          homeTo="/editorial-board"
        />
      </div>
    );
  }

  const authoredArticles = ARTICLES.filter((a) =>
    a.authors.some((au) => au.authorSlug === profile.slug),
  );
  const authoredBooks = BOOKS.filter((b) =>
    b.authors.some((au) => au.authorSlug === profile.slug),
  );
  const authoredChapters = BOOK_CHAPTERS.filter((c) =>
    c.authors.some((au) => au.authorSlug === profile.slug),
  );
  const editedOrAuthoredProceedings = PROCEEDINGS.filter(
    (p) =>
      p.editors.some((ed) => ed.authorSlug === profile.slug) ||
      p.papers.some((paper) =>
        paper.authors.some((au) => au.authorSlug === profile.slug),
      ),
  );
  const associatedJournals = JOURNALS.filter((j) =>
    profile.journalSlugs.includes(j.slug),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Researcher & Editorial Profile"
        badge={profile.boardRole ? `${profile.boardRole} · Demo` : 'Demo Profile'}
        title={profile.name}
        subtitle={profile.roleTitle}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Editorial Board', to: '/editorial-board' },
          { label: profile.name },
        ]}
      >
        <Link
          to="/editorial-board"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          All Editorial Profiles
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile Summary Card */}
        <section
          aria-label="Researcher Biography and Metrics"
          className="grid gap-6 rounded-card border border-border bg-page p-5 sm:p-6 lg:grid-cols-[1.5fr_1fr]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <ScholarAvatarSvg
              name={profile.name}
              tone="blue"
              className="h-20 w-20 shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="space-y-1 text-sm text-ink">
                <p className="flex items-start gap-2">
                  <Building2
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{profile.affiliation}</span>
                </p>
                <p className="flex items-center gap-2 text-muted">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{profile.country}</span>
                </p>
                <p className="text-xs text-muted">
                  <span className="font-semibold text-navy">
                    Sample ORCID (Demo):
                  </span>{' '}
                  <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-navy">
                    {profile.orcidDemo}
                  </code>
                </p>
              </div>

              <p className="font-editorial text-base leading-relaxed text-ink">
                {profile.bio}
              </p>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wide text-muted">
                  Research Interests
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.researchInterests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-editorial border border-border bg-surface px-2.5 py-1 text-xs font-medium text-navy"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-editorial border border-border bg-surface p-4 sm:p-5">
            <div className="flex items-start gap-2 text-xs text-navy">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                <strong>Simulated Metrics (Demo):</strong> Counts below are illustrative demonstration values.
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 border-y border-border py-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Publications (Demo)
                </dt>
                <dd className="mt-0.5 font-serif text-2xl font-bold text-navy">
                  {profile.metricsDemo.publicationsCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Citations (Demo)
                </dt>
                <dd className="mt-0.5 font-serif text-2xl font-bold text-navy">
                  {profile.metricsDemo.citationsCount.toLocaleString('en-US')}
                </dd>
              </div>
            </dl>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wide text-muted">
                Disciplines
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile.subjectSlugs.map((sSlug) => {
                  const subj = getSubjectBySlug(sSlug);
                  return (
                    <Link
                      key={sSlug}
                      to={`/subjects/${sSlug}`}
                      className="rounded-editorial border border-border bg-white px-2.5 py-1 text-xs font-semibold text-primary hover:border-primary hover:bg-lightBlue"
                    >
                      {subj?.name ?? sSlug}
                    </Link>
                  );
                })}
              </div>
            </div>

            {associatedJournals.length > 0 && (
              <div>
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
                  <Award className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Editorial Appointments (Demo)</span>
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {associatedJournals.map((journal) => (
                    <li key={journal.id}>
                      <Link
                        to={`/journals/${journal.slug}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        {journal.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Authored Articles */}
        {authoredArticles.length > 0 && (
          <section aria-label="Authored Articles">
            <SectionHeading
              eyebrow="Journal Articles"
              title={`Published Articles in Catalog (${authoredArticles.length})`}
              className="mb-6"
            />
            <div className="grid gap-5 lg:grid-cols-2">
              {authoredArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        )}

        {/* Authored Books */}
        {authoredBooks.length > 0 && (
          <section aria-label="Authored Books">
            <SectionHeading
              eyebrow="Books & Monographs"
              title={`Books & Edited Volumes (${authoredBooks.length})`}
              className="mb-6"
            />
            <div className="grid gap-5 md:grid-cols-2">
              {authoredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </section>
        )}

        {/* Authored Book Chapters */}
        {authoredChapters.length > 0 && (
          <section aria-label="Authored Book Chapters">
            <SectionHeading
              eyebrow="Book Chapters"
              title={`Book Chapters (${authoredChapters.length})`}
              className="mb-6"
            />
            <div className="grid gap-5 md:grid-cols-2">
              {authoredChapters.map((chapter) => (
                <ChapterCard key={chapter.id} chapter={chapter} />
              ))}
            </div>
          </section>
        )}

        {/* Conference Proceedings Contributions */}
        {editedOrAuthoredProceedings.length > 0 && (
          <section aria-label="Conference Proceedings Contributions">
            <SectionHeading
              eyebrow="Conference Proceedings"
              title={`Proceedings Volumes (${editedOrAuthoredProceedings.length})`}
              className="mb-6"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {editedOrAuthoredProceedings.map((proc) => (
                <article
                  key={proc.id}
                  className="rounded-card border border-border bg-page p-5"
                >
                  <span className="rounded-editorial bg-navy px-2 py-0.5 text-xs font-bold text-white">
                    {proc.acronym}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-bold text-navy">
                    <Link
                      to={`/proceedings/${proc.slug}`}
                      className="hover:text-primary hover:underline"
                    >
                      {proc.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    {proc.location} · {proc.dates}
                  </p>
                  <Link
                    to={`/proceedings/${proc.slug}`}
                    className="mt-3 inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Explore Proceedings →</span>
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default AuthorProfilePage;
