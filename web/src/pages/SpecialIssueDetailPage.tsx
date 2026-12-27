import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, FileUp, Users } from 'lucide-react';
import { findBySlug, useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { formatDeadline } from '../utils/dates';
import { usePageSeo } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { ArticleCard } from '../components/scholarly/ArticleCard';

function getStatusClasses(status: 'Active' | 'Upcoming' | 'Closed'): string {
  switch (status) {
    case 'Active':
      return 'border-success/40 bg-success/10 text-success';
    case 'Upcoming':
      return 'border-primary/40 bg-lightBlue text-primary';
    case 'Closed':
      return 'border-border bg-white text-muted';
  }
}

export function SpecialIssueDetailPage() {
  const [allArticles, allSubjects] = useCatalogues('articles', 'subjects');
  const { slug = '' } = useParams<{ slug: string }>();
  const specialIssue = useCatalogueRecord('special-issues', slug);

  usePageSeo({
    title: specialIssue ? specialIssue.title : 'Special Issue Not Found',
    description: specialIssue
      ? specialIssue.summary
      : 'The requested Special Issue could not be located in the Xilvora Ink demonstration catalog.',
    canonicalPath: `/special-issues/${slug}`,
    ogType: 'website',
  });

  const collectionArticles = useMemo(() => {
    if (!specialIssue) return [];
    return allArticles.filter(
      (a) =>
        specialIssue.articleSlugs.includes(a.slug) ||
        a.specialIssueSlug === specialIssue.slug,
    );
  }, [allArticles, specialIssue]);

  if (!specialIssue) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Special Issue Not Found"
          message={`No Special Issue matching "${slug}" exists in the Xilvora Ink demonstration catalog.`}
          homeTo="/special-issues"
        />
      </div>
    );
  }

  const isOpen = specialIssue.status !== 'Closed';

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Special Issues', to: '/special-issues' },
              { label: specialIssue.title },
            ]}
          />

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-editorial border px-2.5 py-0.5 text-xs font-semibold ${getStatusClasses(
                    specialIssue.status,
                  )}`}
                >
                  {specialIssue.status} Special Issue
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                  <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Submission Deadline: {formatDeadline(specialIssue.submissionDeadline)}</span>
                </span>
              </div>

              <h1 className="font-serif text-2xl font-bold leading-tight text-navy sm:text-3xl">
                {specialIssue.title}
              </h1>

              <p className="text-sm text-muted">
                Host Journal:{' '}
                <Link
                  to={`/journals/${specialIssue.journalSlug}`}
                  className="font-semibold text-primary hover:underline"
                >
                  {specialIssue.journalTitle}
                </Link>
              </p>

              <p className="font-editorial text-base leading-relaxed text-ink">
                {specialIssue.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {specialIssue.subjectSlugs.map((subSlug) => {
                  const sub = findBySlug(allSubjects, subSlug);
                  return (
                    <Link
                      key={subSlug}
                      to={`/subjects/${subSlug}`}
                      className="rounded-editorial border border-border bg-white px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                    >
                      {sub?.name ?? subSlug}
                    </Link>
                  );
                })}
              </div>
            </div>

            {isOpen && (
              <div className="shrink-0">
                <Link
                  to={`/submit?specialIssue=${specialIssue.slug}&journal=${specialIssue.journalSlug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <FileUp className="h-4 w-4" aria-hidden="true" />
                  <span>Submit to Special Issue</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-card border border-border bg-white p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-navy">
                Collection Scope & Priority Topics
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink">
                {specialIssue.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-navy">
                Submission Instructions
              </h2>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink">
                {specialIssue.submissionInstructions.map((step, idx) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {isOpen && (
                <div className="mt-5 border-t border-border pt-4">
                  <Link
                    to={`/submit?specialIssue=${specialIssue.slug}&journal=${specialIssue.journalSlug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
                  >
                    <FileUp className="h-4 w-4" aria-hidden="true" />
                    <span>Open Pre-Filled Submission Form (Demo)</span>
                  </Link>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-navy">
                Articles in This Collection ({collectionArticles.length})
              </h2>
              {collectionArticles.length === 0 ? (
                <EmptyState
                  title="Collection articles forthcoming"
                  description="Accepted articles for this thematic collection will appear here upon publication."
                  actionLabel={
                    isOpen ? 'Submit a Manuscript (Demo)' : 'Browse All Articles'
                  }
                  actionTo={
                    isOpen
                      ? `/submit?specialIssue=${specialIssue.slug}&journal=${specialIssue.journalSlug}`
                      : '/articles'
                  }
                />
              ) : (
                <div className="space-y-4">
                  {collectionArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <section className="rounded-card border border-border bg-white p-5">
              <div className="flex items-center gap-2 text-primary">
                <Users className="h-4 w-4" aria-hidden="true" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
                  Guest Editorial Team (Demo)
                </h2>
              </div>
              <ul className="mt-4 divide-y divide-border">
                {specialIssue.guestEditors.map((editor) => (
                  <li key={editor.authorSlug} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      to={`/authors/${editor.authorSlug}`}
                      className="font-serif text-base font-bold text-primary hover:underline"
                    >
                      {editor.name}
                    </Link>
                    {editor.isCorresponding && (
                      <span className="ml-2 rounded bg-lightBlue px-1.5 py-0.5 text-[10px] font-semibold text-navy">
                        Lead Guest Editor
                      </span>
                    )}
                    <p className="mt-0.5 text-xs text-muted">
                      {editor.affiliation}
                    </p>
                    {editor.orcidDemo && (
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        ORCID: {editor.orcidDemo}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default SpecialIssueDetailPage;
