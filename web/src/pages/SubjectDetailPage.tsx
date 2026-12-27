import { Link, useParams } from 'react-router-dom';
import { Calendar, FileUp, FolderOpen, Layers, Sparkles } from 'lucide-react';
import { findBySlug, useCatalogues } from '../api/catalogue';
import { formatDeadline } from '../utils/dates';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { JournalCard } from '../components/scholarly/JournalCard';
import { ArticleCard } from '../components/scholarly/ArticleCard';
import { BookCard } from '../components/scholarly/BookCard';
import { SpecialIssueCard } from '../components/scholarly/SpecialIssueCard';

export function SubjectDetailPage() {
  const [allArticles, allBooks, allCollections, allJournals, allSpecialIssues, allCalls, allSubjects] = useCatalogues('articles', 'books', 'collections', 'journals', 'special-issues', 'calls-for-papers', 'subjects');
  const { slug = '' } = useParams<{ slug: string }>();
  const subject = findBySlug(allSubjects, slug);

  usePageSeo({
    title: subject
      ? `${subject.name} — Subject Portal`
      : 'Subject Discipline Not Found',
    description: subject
      ? `${subject.shortDescription} Explore related Xilvora Ink journals, peer-reviewed articles, books, and special issues.`
      : 'The requested subject portal could not be found in the Xilvora Ink demonstration catalog.',
    canonicalPath: subject ? `/subjects/${subject.slug}` : `/subjects/${slug}`,
    ogType: 'website',
  });

  if (!subject) {
    return (
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Subject Discipline Not Found"
          message={`We could not find a subject portal matching "${slug}". Browse all ${allSubjects.length} scholarly disciplines or search the catalog.`}
          homeTo="/subjects"
        />
      </div>
    );
  }

  const matchSlugs = subject.relatedSlugs;
  const matchesSubject = (itemSlugs: string[]) =>
    itemSlugs.some((s) => matchSlugs.includes(s as typeof subject.slug));

  const relatedJournals = allJournals.filter((j) => matchesSubject(j.subjectSlugs));
  const relatedArticles = allArticles.filter((a) => matchesSubject(a.subjectSlugs));
  const relatedBooks = allBooks.filter((b) => matchesSubject(b.subjectSlugs));
  const relatedSpecialIssues = allSpecialIssues.filter((si) =>
    matchesSubject(si.subjectSlugs),
  );
  const relatedCfps = allCalls.filter((cfp) =>
    matchesSubject(cfp.subjectSlugs),
  );
  const relatedCollections = allCollections.filter((col) =>
    matchesSubject(col.subjectSlugs),
  );

  const siblingSubjects = allSubjects.filter((s) => s.slug !== subject.slug).slice(0, 6);

  return (
    <div>
      <PageHeader
        eyebrow="Subject Portal"
        badge="Demonstration Catalog"
        title={subject.name}
        subtitle={subject.shortDescription}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Subjects', to: '/subjects' },
          { label: subject.name },
        ]}
      >
        <Link
          to={`/articles?subject=${subject.slug}`}
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
        >
          Browse Subject Articles
        </Link>
        <Link
          to="/submit"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lime-hover"
        >
          <FileUp className="h-4 w-4" aria-hidden="true" />
          <span>Submit Manuscript</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Discipline Overview & Key Research Themes */}
        <section
          aria-labelledby="subject-overview-heading"
          className="ambient-card grid gap-6 rounded-card border border-border bg-surface p-5 sm:p-6 lg:grid-cols-[1.5fr_1fr]"
        >
          <div>
            <h2
              id="subject-overview-heading"
              className="text-xl font-bold text-ink"
            >
              Discipline Overview
            </h2>
            <p className="mt-3 font-editorial text-base leading-relaxed text-charcoal">
              {subject.overview}
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Journals
                </dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">
                  {relatedJournals.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Articles
                </dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">
                  {relatedArticles.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Books
                </dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">
                  {relatedBooks.length}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-card border border-border bg-page p-4 sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink">
              <Layers className="h-4 w-4 text-ink" aria-hidden="true" />
              <span>Key Research Themes</span>
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-charcoal">
              {subject.keyThemes.map((theme) => (
                <li key={theme} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime ring-1 ring-ink/20"
                    aria-hidden="true"
                  />
                  <span>{theme}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related Journals */}
        <section aria-label="Related Journals">
          <SectionHeading
            eyebrow="Journals"
            title={`Journals in ${subject.name} (${relatedJournals.length})`}
            actionLabel="All Journals A–Z"
            actionTo="/journals"
            className="mb-6"
          />
          {relatedJournals.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {relatedJournals.map((journal) => (
                <JournalCard key={journal.id} journal={journal} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No direct journal records in this demo slice"
              description="Explore the full journal directory to view cross-disciplinary venues."
              actionLabel="Browse All Journals"
              actionTo="/journals"
            />
          )}
        </section>

        {/* Latest Articles */}
        <section aria-label="Latest Articles">
          <SectionHeading
            eyebrow="Peer-Reviewed Research"
            title={`Latest Articles in ${subject.name} (${relatedArticles.length})`}
            actionLabel="All Articles"
            actionTo={`/articles?subject=${subject.slug}`}
            className="mb-6"
          />
          {relatedArticles.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {relatedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No sample articles assigned yet"
              description="Browse our full discovery catalog to inspect articles across all 7 types."
              actionLabel="Explore Articles"
              actionTo="/articles"
            />
          )}
        </section>

        {/* Books */}
        <section aria-label="Books and Monographs">
          <SectionHeading
            eyebrow="Books & Handbooks"
            title={`Monographs & Reference Works (${relatedBooks.length})`}
            actionLabel="All Books"
            actionTo={`/books?subject=${subject.slug}`}
            className="mb-6"
          />
          {relatedBooks.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {relatedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No books listed under this discipline"
              description="View our complete scholarly book catalog for interdisciplinary titles."
              actionLabel="Browse Book Catalog"
              actionTo="/books"
            />
          )}
        </section>

        {/* Curated Collections */}
        {relatedCollections.length > 0 && (
          <section aria-label="Curated Collections">
            <SectionHeading
              eyebrow="Collections"
              title={`Curated Collections in ${subject.name}`}
              actionLabel="All Collections"
              actionTo="/collections"
              className="mb-6"
            />
            <div className="grid gap-5 md:grid-cols-2">
              {relatedCollections.map((col) => (
                <article
                  key={col.id}
                  className="ambient-card rounded-card border border-border bg-page p-5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-soft px-3 py-0.5 font-medium text-ink">
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {col.category}
                    </span>
                    <span className="text-muted">{col.openAccessCount} OA items (Demo)</span>
                  </div>
                  <h3 className="mt-3 font-editorial text-lg font-medium text-ink">
                    {col.title}
                  </h3>
                  <p className="mt-2 text-sm text-charcoal">{col.description}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <span className="text-muted">Curated by {col.curator}</span>
                    <Link
                      to={`/collections#${col.slug}`}
                      className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-charcoal"
                    >
                      Inspect Collection →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Special Issues & Open Calls for Papers */}
        <section aria-label="Special Issues and Calls for Papers">
          <SectionHeading
            eyebrow="Thematic Collections"
            title="Special Issues & Open Calls for Papers"
            actionLabel="All Calls for Papers"
            actionTo="/call-for-papers"
            className="mb-6"
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Sparkles className="h-4 w-4 text-ink" aria-hidden="true" />
                <span>Special Issues ({relatedSpecialIssues.length})</span>
              </h3>
              {relatedSpecialIssues.length > 0 ? (
                <div className="space-y-4">
                  {relatedSpecialIssues.map((si) => (
                    <SpecialIssueCard key={si.id} specialIssue={si} />
                  ))}
                </div>
              ) : (
                <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
                  No active special issues mapped directly to {subject.name}.{' '}
                  <Link
                    to="/special-issues"
                    className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-2"
                  >
                    View all special issues
                  </Link>
                  .
                </p>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Calendar className="h-4 w-4 text-ink" aria-hidden="true" />
                <span>Calls for Papers ({relatedCfps.length})</span>
              </h3>
              {relatedCfps.length > 0 ? (
                <div className="space-y-4">
                  {relatedCfps.map((cfp) => (
                    <article
                      key={cfp.id}
                      className="ambient-card rounded-card border border-border bg-page p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-medium text-ink">
                          {cfp.urgency}
                        </span>
                        <span className="text-xs font-medium text-muted">
                          Deadline: {formatDeadline(cfp.deadline)}
                        </span>
                      </div>
                      <h4 className="mt-2 font-editorial text-base font-medium text-ink">
                        {cfp.title}
                      </h4>
                      <p className="mt-1 text-xs text-muted">
                        Journal:{' '}
                        <Link
                          to={`/journals/${cfp.journalSlug}`}
                          className="font-semibold text-ink hover:underline"
                        >
                          {cfp.journalTitle}
                        </Link>
                      </p>
                      <p className="mt-2 text-sm text-charcoal">{cfp.summary}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {cfp.urgency !== 'Closed' && (
                          <Link
                            to={
                              cfp.specialIssueSlug
                                ? `/submit?journal=${cfp.journalSlug}&specialIssue=${cfp.specialIssueSlug}`
                                : `/submit?journal=${cfp.journalSlug}`
                            }
                            className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-4 py-2 text-xs font-medium text-ink hover:bg-lime-hover"
                          >
                            Submit Manuscript (Demo)
                          </Link>
                        )}
                        <Link
                          to="/call-for-papers"
                          className="inline-flex min-h-[44px] items-center rounded-full border border-border px-4 py-2 text-xs font-medium text-ink hover:border-ink hover:bg-surface"
                        >
                          View All CFPs
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
                  Regular continuous submissions are open across our journals.{' '}
                  <Link
                    to="/call-for-papers"
                    className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-2"
                  >
                    Explore open calls for papers
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Cross-link to Other Disciplines */}
        <section
          aria-label="Related Disciplines"
          className="rounded-card border border-border bg-surface p-5 sm:p-6"
        >
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
            Explore Other Disciplines
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {siblingSubjects.map((item) => (
              <Link
                key={item.slug}
                to={`/subjects/${item.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-soft"
              >
                {item.name}
              </Link>
            ))}
            <Link
              to="/subjects"
              className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-page hover:bg-charcoal"
            >
              All {allSubjects.length} Subjects →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SubjectDetailPage;
