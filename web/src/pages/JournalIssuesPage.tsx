import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Calendar, Layers } from 'lucide-react';
import { useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { ArticleCard } from '../components/scholarly/ArticleCard';
import { JournalCoverSvg } from '../components/common/EditorialMedia';

export function JournalIssuesPage() {
  const [allArticles] = useCatalogues('articles');
  const { slug = '' } = useParams<{ slug: string }>();
  const journal = useCatalogueRecord('journals', slug);

  const journalArticles = useMemo(
    () => (journal ? allArticles.filter((a) => a.journalSlug === journal.slug) : []),
    [allArticles, journal],
  );

  const volumes = useMemo(
    () =>
      Array.from(new Set(journalArticles.map((a) => a.volume))).sort((a, b) => b - a),
    [journalArticles],
  );

  const years = useMemo(
    () => Array.from(new Set(journalArticles.map((a) => a.year))).sort((a, b) => b - a),
    [journalArticles],
  );

  const [selectedVolume, setSelectedVolume] = useState<string>('all');
  const [selectedIssue, setSelectedIssue] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  usePageSeo({
    title: journal
      ? `All Volumes & Issues — ${journal.title}`
      : 'Journal Issues Not Found',
    description: journal
      ? `Browse volume archives, issue tables of contents, and open-access articles in ${journal.title}.`
      : 'The requested journal archive could not be found.',
    canonicalPath: `/journals/${slug}/issues`,
    ogType: 'website',
  });

  if (!journal) {
    return (
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="Journal Not Found"
          message={`No journal archive matches "${slug}". Explore our complete A–Z journal directory.`}
          homeTo="/journals"
        />
      </div>
    );
  }

  const availableIssues = Array.from(
    new Set(
      journalArticles
        .filter((a) =>
          selectedVolume === 'all' ? true : a.volume === Number(selectedVolume),
        )
        .map((a) => a.issue),
    ),
  ).sort((a, b) => a - b);

  const filteredArticles = journalArticles.filter((article) => {
    if (selectedVolume !== 'all' && article.volume !== Number(selectedVolume)) {
      return false;
    }
    if (selectedIssue !== 'all' && article.issue !== Number(selectedIssue)) {
      return false;
    }
    if (selectedYear !== 'all' && article.year !== Number(selectedYear)) {
      return false;
    }
    return true;
  });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedArticles = filteredArticles.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div>
      <PageHeader
        eyebrow={`${journal.abbreviation} · Volume & Issue Archive`}
        badge={journal.accessModel}
        title={`${journal.title} — Archive`}
        subtitle={`Browse volumes, issues, and demonstration articles published in ${journal.title} (founded ${journal.foundedYear}).`}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Journals', to: '/journals' },
          { label: journal.title, to: `/journals/${journal.slug}` },
          { label: 'Issues & Volumes' },
        ]}
      >
        <Link
          to={`/journals/${journal.slug}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-soft"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Journal Overview</span>
        </Link>
        <Link
          to={`/journals/${journal.slug}/editorial-board`}
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lime-hover"
        >
          Editorial Board
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[290px_1fr]">
          {/* Left Volume & Year Archive Navigator */}
          <aside className="space-y-6">
            <div className="ambient-card rounded-card border border-border bg-page p-5">
              <div className="flex items-start gap-4">
                <JournalCoverSvg
                  title={journal.title}
                  abbreviation={journal.abbreviation}
                  tone={journal.coverTone}
                  className="w-20 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Frequency
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {journal.frequency}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    Online ISSN: <span className="font-mono">{journal.sampleIssnOnline}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-card border border-border bg-surface p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Filter Volume & Issue</span>
              </div>

              <div>
                <label
                  htmlFor="archive-volume"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                >
                  Volume
                </label>
                <select
                  id="archive-volume"
                  value={selectedVolume}
                  onChange={(e) => {
                    setSelectedVolume(e.target.value);
                    setSelectedIssue('all');
                    setCurrentPage(1);
                  }}
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="all">All Volumes ({volumes.length || 1})</option>
                  {volumes.map((v) => (
                    <option key={v} value={String(v)}>
                      Volume {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="archive-issue"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                >
                  Issue
                </label>
                <select
                  id="archive-issue"
                  value={selectedIssue}
                  onChange={(e) => {
                    setSelectedIssue(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="all">All Issues</option>
                  {availableIssues.map((iss) => (
                    <option key={iss} value={String(iss)}>
                      Issue {iss}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="archive-year"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                >
                  Publication Year
                </label>
                <select
                  id="archive-year"
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="all">All Years</option>
                  {years.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedVolume('all');
                  setSelectedIssue('all');
                  setSelectedYear('all');
                  setCurrentPage(1);
                }}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full border border-border bg-page px-4 text-xs font-semibold text-ink hover:border-ink"
              >
                Reset Archive Filters
              </button>
            </div>
          </aside>

          {/* Right Archive Articles */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm text-ink">
                <Calendar className="h-4 w-4 text-muted" aria-hidden="true" />
                <span>
                  Showing <strong>{filteredArticles.length}</strong> indexed sample{' '}
                  {filteredArticles.length === 1 ? 'article' : 'articles'} in archive
                </span>
              </div>
              <Link
                to={`/submit?journal=${journal.slug}`}
                className="text-xs font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
              >
                Submit to next issue →
              </Link>
            </div>

            {pagedArticles.length > 0 ? (
              <>
                <div className="grid gap-5">
                  {pagedArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
                {totalPages > 1 && (
                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={filteredArticles.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                  />
                )}
              </>
            ) : (
              <EmptyState
                title="No articles match the selected volume or issue filter"
                description="Reset the archive filters or explore all articles across the platform."
                actionLabel="Browse All Articles"
                actionTo="/articles"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default JournalIssuesPage;
