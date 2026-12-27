import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  FileUp,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { findBySlug, useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { useLibrary } from '../context/LibraryContext';
import { usePageSeo } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { JournalCoverSvg } from '../components/common/EditorialMedia';
import { Tabs } from '../components/common/Tabs';
import { Modal } from '../components/common/Modal';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { ArticleCard } from '../components/scholarly/ArticleCard';
import { EditorialProfileCard } from '../components/scholarly/EditorialProfileCard';
import { SpecialIssueCard } from '../components/scholarly/SpecialIssueCard';
import { PublicationMetadata } from '../components/scholarly/PublicationMetadata';
import { NewsletterForm } from '../components/forms/NewsletterForm';

export function JournalDetailPage() {
  const [allArticles, allPeople, allSpecialIssues, allSubjects] = useCatalogues('articles', 'people', 'special-issues', 'subjects');
  const { slug = '' } = useParams<{ slug: string }>();
  const journal = useCatalogueRecord('journals', slug);
  const { recordView } = useLibrary();
  const [alertModalOpen, setAlertModalOpen] = useState(false);

  usePageSeo({
    title: journal ? journal.title : 'Journal Not Found',
    description: journal
      ? journal.description
      : 'The requested journal record could not be located in the Xilvora Ink demonstration catalog.',
    canonicalPath: `/journals/${slug}`,
    ogType: 'website',
  });

  useEffect(() => {
    if (!journal) return;
    recordView({
      entityType: 'journal',
      slug: journal.slug,
      title: journal.title,
      url: `/journals/${journal.slug}`,
      subtitle: `${journal.publicationType} · Sample ISSN ${journal.sampleIssnOnline}`,
    });
  }, [journal, recordView]);

  const journalArticles = useMemo(
    () => (journal ? allArticles.filter((a) => a.journalSlug === journal.slug) : []),
    [allArticles, journal],
  );

  const journalSpecialIssues = useMemo(
    () =>
      journal
        ? allSpecialIssues.filter((si) => si.journalSlug === journal.slug)
        : [],
    [allSpecialIssues, journal],
  );

  if (!journal) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Journal Record Not Found"
          message={`No journal matching "${slug}" exists in the Xilvora Ink demonstration catalog.`}
          homeTo="/journals"
        />
      </div>
    );
  }

  const editorInChief = findBySlug(allPeople, journal.editorInChiefSlug);
  const boardMembers = journal.editorialBoardSlugs
    .map((memberSlug) => findBySlug(allPeople, memberSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const metadataRows = [
    { label: 'Journal Title', value: journal.title },
    { label: 'ISO Abbreviation', value: journal.abbreviation },
    {
      label: 'Sample Print ISSN (Demo)',
      value: <code className="font-mono text-navy">{journal.sampleIssnPrint}</code>,
    },
    {
      label: 'Sample Online ISSN (Demo)',
      value: <code className="font-mono text-navy">{journal.sampleIssnOnline}</code>,
    },
    { label: 'Publication Type', value: journal.publicationType },
    { label: 'Access Model', value: journal.accessModel },
    { label: 'Publishing Frequency', value: journal.frequency },
    { label: 'Founded (Demo Catalog)', value: String(journal.foundedYear) },
    { label: 'Sample APC Tier', value: journal.sampleApcTier },
    {
      label: 'Indexing Status (Demo)',
      value: 'Demonstration Indexing Metadata — For Prototype Display Only',
    },
  ];

  return (
    <div>
      {/* Journal Banner */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Journals', to: '/journals' },
              { label: journal.title },
            ]}
          />

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start min-w-0 flex-1">
              <div className="w-28 shrink-0 sm:w-32">
                <JournalCoverSvg
                  title={journal.title}
                  abbreviation={journal.abbreviation}
                  tone={journal.coverTone}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                      journal.accessModel === 'Open Access'
                        ? 'bg-lime font-bold text-ink'
                        : 'border border-border bg-page text-ink'
                    }`}
                  >
                    {journal.accessModel}
                  </span>
                  <span className="rounded-full border border-border bg-page px-3 py-0.5 text-xs font-medium text-ink">
                    {journal.publicationType}
                  </span>
                  <span className="text-xs font-medium text-muted">
                    {journal.frequency} · Est. {journal.foundedYear}
                  </span>
                </div>

                <h1 className="mt-3 font-sans text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {journal.title}
                </h1>

                <p className="mt-2 font-editorial text-base leading-relaxed text-charcoal">
                  {journal.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
                  <span>
                    <strong className="text-ink">Sample Print ISSN (Demo):</strong>{' '}
                    <code className="font-mono">{journal.sampleIssnPrint}</code>
                  </span>
                  <span>
                    <strong className="text-ink">Sample Online ISSN (Demo):</strong>{' '}
                    <code className="font-mono">{journal.sampleIssnOnline}</code>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {journal.subjectSlugs.map((subSlug) => {
                    const sub = findBySlug(allSubjects, subSlug);
                    return (
                      <Link
                        key={subSlug}
                        to={`/subjects/${subSlug}`}
                        className="rounded-full border border-border bg-page px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-soft"
                      >
                        {sub?.name ?? subSlug}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link
                to={`/submit?journal=${journal.slug}`}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Submit Manuscript</span>
              </Link>

              <Link
                to={`/journals/${journal.slug}/issues`}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-ink bg-page px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Volumes &amp; Issues</span>
              </Link>

              <button
                type="button"
                onClick={() => setAlertModalOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-surface-soft"
              >
                <Bell className="h-4 w-4 text-ink" aria-hidden="true" />
                <span>Sign Up for TOC Alerts</span>
              </button>
            </div>
          </div>

          {/* Sample Metrics Pill Strip (Stitch journal_home_1) */}
          <dl className="mt-6 grid grid-cols-1 gap-3 rounded-card border border-border bg-page p-4 shadow-ambient sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-semibold text-muted">
                Impact Factor (Demo Dataset)
              </dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {journal.metrics.impactFactorStatus}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">
                CiteScore (Demo Dataset)
              </dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {journal.metrics.citeScoreStatus}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">
                Simulated First Decision
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                <Clock className="h-4 w-4 text-olive" aria-hidden="true" />
                <span>{journal.metrics.firstDecisionDays} days (Simulated)</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">
                Simulated Acceptance &amp; Usage
              </dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {journal.metrics.acceptanceRateLabel}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Sticky Sub-Nav Quick Links for Journal Showcase (Stitch journal_home_1) */}
      <div className="border-b border-border bg-page">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to={`/journals/${journal.slug}/issues`}
              className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
            >
              Volumes &amp; Issues Archive
            </Link>
            <Link
              to={`/journals/${journal.slug}/editorial-board`}
              className="font-semibold text-ink hover:underline"
            >
              Full Editorial Board
            </Link>
            <Link
              to={`/articles?journal=${journal.slug}`}
              className="font-semibold text-ink hover:underline"
            >
              Search Articles in {journal.abbreviation}
            </Link>
          </div>
          <Link
            to="/journals"
            className="font-medium text-muted hover:text-ink"
          >
            ← Back to All Journals Directory
          </Link>
        </div>
      </div>

      {/* 7 Interactive Tabs */}
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <Tabs
          ariaLabel="Journal sections"
          items={[
            {
              id: 'overview',
              label: 'Overview',
              content: (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-8">
                    <section className="rounded-card border border-border bg-page p-5 shadow-ambient sm:p-6">
                      <h2 className="font-sans text-xl font-bold text-ink">
                        About This Journal
                      </h2>
                      <p className="mt-3 font-editorial text-base leading-relaxed text-charcoal">
                        {journal.description}
                      </p>

                      <h3 className="mt-5 text-sm font-bold uppercase tracking-wide text-ink">
                        Core Scope Highlights
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-sm text-charcoal">
                        {journal.aimsAndScope.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    {journalArticles.length > 0 && (
                      <section className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="font-serif text-xl font-bold text-navy">
                            Recent Published Articles
                          </h2>
                          <Link
                            to={`/articles?journal=${journal.slug}`}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            View in Articles Discovery →
                          </Link>
                        </div>
                        <div className="space-y-4">
                          {journalArticles.slice(0, 3).map((article) => (
                            <ArticleCard key={article.id} article={article} />
                          ))}
                        </div>
                      </section>
                    )}

                    {journalSpecialIssues.length > 0 && (
                      <section className="space-y-4">
                        <h2 className="font-serif text-xl font-bold text-navy">
                          Journal Special Issues
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {journalSpecialIssues.map((si) => (
                            <SpecialIssueCard key={si.id} specialIssue={si} />
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  <aside className="space-y-6 lg:col-span-4">
                    <PublicationMetadata
                      caption="Journal Bibliographic Summary (Demo)"
                      rows={metadataRows}
                    />
                    <div className="rounded-card border border-border bg-surface p-5">
                      <h3 className="font-serif text-base font-bold text-navy">
                        Receive Issue & TOC Alerts
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        Sign up locally to preview table-of-contents notifications for {journal.abbreviation}.
                      </p>
                      <div className="mt-4">
                        <NewsletterForm
                          variant="footer"
                          defaultInterest={journal.subjectSlugs[0]}
                        />
                      </div>
                    </div>
                  </aside>
                </div>
              ),
            },
            {
              id: 'articles',
              label: 'Articles',
              count: journalArticles.length,
              content:
                journalArticles.length === 0 ? (
                  <EmptyState
                    title="No sample articles assigned yet"
                    description="Browse the full Articles Discovery catalog or submit a demonstration manuscript to this journal."
                    actionLabel="Browse All Articles"
                    actionTo="/articles"
                  />
                ) : (
                  <div className="space-y-4">
                    {journalArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                ),
            },
            {
              id: 'editorial-board',
              label: 'Editorial Board',
              count: (editorInChief ? 1 : 0) + boardMembers.length,
              content: (
                <div className="space-y-6">
                  <p className="rounded-editorial border border-border bg-lightBlue/60 px-4 py-3 text-xs text-ink">
                    Demonstration Editorial Roster: All editorial appointments and institutional affiliations shown below are fictional demonstration profiles.
                  </p>

                  {editorInChief && (
                    <div>
                      <h2 className="mb-3 font-serif text-xl font-bold text-navy">
                        Editor-in-Chief
                      </h2>
                      <div className="max-w-xl">
                        <EditorialProfileCard
                          profile={editorInChief}
                          journalTitle={journal.title}
                        />
                      </div>
                    </div>
                  )}

                  {boardMembers.length > 0 && (
                    <div>
                      <h2 className="mb-3 font-serif text-xl font-bold text-navy">
                        Associate & Advisory Board Members
                      </h2>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {boardMembers.map((member) => (
                          <EditorialProfileCard
                            key={member.slug}
                            profile={member}
                            journalTitle={journal.title}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ),
            },
            {
              id: 'submission-guidelines',
              label: 'Submission Guidelines',
              content: (
                <div className="max-w-3xl space-y-5 rounded-card border border-border bg-white p-6">
                  <h2 className="font-serif text-xl font-bold text-navy">
                    Manuscript Preparation & Submission Checklist
                  </h2>
                  <ul className="space-y-3 text-sm leading-relaxed text-ink">
                    {journal.submissionGuidelinesSummary.map((rule) => (
                      <li key={rule} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                    <Link
                      to={`/submit?journal=${journal.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-5 py-2 text-sm font-semibold text-ink hover:bg-lime-hover"
                    >
                      <FileUp className="h-4 w-4" aria-hidden="true" />
                      <span>Submit to {journal.abbreviation}</span>
                    </Link>
                    <Link
                      to="/authors/guidelines"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-ink hover:border-ink"
                    >
                      <BookOpen className="h-4 w-4 text-ink" aria-hidden="true" />
                      <span>Full Author Guidelines & Templates</span>
                    </Link>
                  </div>
                </div>
              ),
            },
            {
              id: 'aims-scope',
              label: 'Aims and Scope',
              content: (
                <div className="max-w-3xl space-y-4 rounded-card border border-border bg-white p-6">
                  <h2 className="font-serif text-xl font-bold text-navy">
                    Aims and Scope
                  </h2>
                  <p className="font-editorial text-base leading-relaxed text-ink">
                    {journal.description}
                  </p>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-ink">
                    {journal.aimsAndScope.map((topic) => (
                      <li key={topic} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            },
            {
              id: 'publication-ethics',
              label: 'Publication Ethics',
              content: (
                <div className="max-w-3xl space-y-5 rounded-card border border-border bg-white p-6">
                  <div className="flex items-center gap-2 text-primary">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Editorial Integrity Charter
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-navy">
                    Publication Ethics & Peer Review Standards
                  </h2>
                  <ul className="space-y-3 text-sm leading-relaxed text-ink">
                    {journal.ethicsCharterSummary.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                    <Link
                      to="/publication-ethics"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
                    >
                      Platform Publication Ethics Policy →
                    </Link>
                    <Link
                      to="/peer-review"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
                    >
                      Peer Review Workflow →
                    </Link>
                  </div>
                </div>
              ),
            },
            {
              id: 'journal-metrics',
              label: 'Journal Metrics',
              content: (
                <div className="space-y-5">
                  <div className="flex items-start gap-2.5 rounded-editorial border border-warning/40 bg-surface px-4 py-3 text-xs text-ink">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    <span>
                      Scholarly Data Integrity Notice: Xilvora Ink does not fabricate commercial Impact Factors, CiteScores, or third-party indexing claims. Metrics below are explicitly labeled prototype figures.
                    </span>
                  </div>

                  <PublicationMetadata
                    caption={`${journal.title} — Demonstration Metrics & Turnaround`}
                    rows={[
                      {
                        label: 'Impact Factor Status',
                        value: journal.metrics.impactFactorStatus,
                      },
                      {
                        label: 'CiteScore Status',
                        value: journal.metrics.citeScoreStatus,
                      },
                      {
                        label: 'Simulated Acceptance Rate',
                        value: journal.metrics.acceptanceRateLabel,
                      },
                      {
                        label: 'Simulated Time to First Decision',
                        value: `${journal.metrics.firstDecisionDays} days (Simulated Editorial Metric)`,
                      },
                      {
                        label: 'Annual Usage Summary',
                        value: journal.metrics.annualDownloadsLabel,
                      },
                      {
                        label: 'Sample APC Tier',
                        value: journal.sampleApcTier,
                      },
                    ]}
                  />
                </div>
              ),
            },
          ]}
        />
      </div>

      {alertModalOpen && (
        <Modal
          isOpen
          onClose={() => setAlertModalOpen(false)}
          title={`TOC Alerts: ${journal.abbreviation}`}
          subtitle="Subscribe locally to receive simulated issue notifications for this demonstration journal."
          size="md"
        >
          <NewsletterForm
            variant="card"
            defaultInterest={journal.subjectSlugs[0]}
          />
        </Modal>
      )}
    </div>
  );
}

export default JournalDetailPage;
