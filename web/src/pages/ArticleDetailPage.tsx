import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Download,
  LockOpen,
  Quote,
} from 'lucide-react';
import { useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { useLibrary } from '../context/LibraryContext';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import type { CitationInput } from '../types/search';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ArticleDiagramSvg } from '../components/common/EditorialMedia';
import { ErrorState } from '../components/common/ErrorState';
import { Modal } from '../components/common/Modal';
import { PageTransition } from '../components/common/MotionPrimitives';
import { Tabs } from '../components/common/Tabs';
import { ArticleMetrics } from '../components/scholarly/ArticleMetrics';
import { CitationBlock } from '../components/scholarly/CitationBlock';
import { DOIComponent } from '../components/scholarly/DOIComponent';
import { RelatedContent } from '../components/scholarly/RelatedContent';
import { ShareButton } from '../components/scholarly/ShareButton';
import { TableOfContents } from '../components/scholarly/TableOfContents';

export function ArticleDetailPage() {
  const [allArticles] = useCatalogues('articles');
  const { slug } = useParams<{ slug: string }>();
  const article = useCatalogueRecord('articles', slug);

  const { showToast } = useToast();
  const { recordView, toggleSaved, isSaved: isItemSaved } = useLibrary();
  const isSaved = article ? isItemSaved('article', article.slug) : false;
  const readingPrefs = usePublishingStore((s) => s.readingPrefs);
  const setTextSize = usePublishingStore((s) => s.setTextSize);
  const toggleDyslexiaFriendly = usePublishingStore(
    (s) => s.toggleDyslexiaFriendly,
  );

  const [activeTab, setActiveTab] = useState('full-text');
  const [citeModalOpen, setCiteModalOpen] = useState(false);

  usePageSeo({
    title: article ? article.title : 'Article Not Found',
    description: article
      ? article.abstract.slice(0, 155)
      : 'The requested article could not be located.',
    canonicalPath: `/articles/${slug ?? ''}`,
    ogType: 'article',
  });

  useEffect(() => {
    if (article) {
      recordView({
        entityType: 'article',
        slug: article.slug,
        title: article.title,
        url: `/articles/${article.slug}`,
        subtitle: `${article.journalTitle} · Vol. ${article.volume}, Issue ${article.issue}`,
      });
    }
  }, [article, recordView]);

  if (!article) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Article Record Not Found"
          message="The requested article slug does not match our demonstration catalog."
          homeTo="/articles"
        />
      </div>
    );
  }

  const tocSections = [
    { id: 'abstract', label: 'Abstract' },
    ...article.sections.map((s) => ({ id: s.id, label: s.heading })),
    { id: 'references', label: 'References' },
  ];

  const citationInput: CitationInput = {
    id: article.id,
    entityType: 'article',
    title: article.title,
    authors: article.authors.map((a) => a.name),
    year: article.year,
    publishedDate: article.publishedDate,
    journalOrBookTitle: article.journalTitle,
    volume: article.volume,
    issue: article.issue,
    pages: article.pages,
    sampleDoi: article.sampleDoi,
    urlPath: `/articles/${article.slug}`,
  };

  const relatedArticles = allArticles.filter(
    (a) =>
      a.slug !== article.slug &&
      a.subjectSlugs.some((s) => article.subjectSlugs.includes(s)),
  ).slice(0, 3);

  const handleSave = () => {
    const saved = toggleSaved({
      entityType: 'article',
      slug: article.slug,
      title: article.title,
      url: `/articles/${article.slug}`,
      authorsLabel: article.authors.map((a) => a.name).join(', '),
      year: article.year,
      sampleDoi: article.sampleDoi,
    });
    if (saved === undefined) return;
    showToast({
      title: saved ? 'Article Saved' : 'Removed from Saved Library',
      message: article.title,
      variant: saved ? 'success' : 'info',
    });
  };

  const readingClasses = [
    readingPrefs.textSize === 'large' ? 'reading-large' : '',
    readingPrefs.dyslexiaFriendly ? 'reading-dyslexia' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <PageTransition>
      {/* Breadcrumb Strip (Stitch article_reading_view) */}
      <div className="border-b border-border bg-page">
        <div className="mx-auto max-w-container px-4 py-3 sm:px-6 lg:px-8">
          <Breadcrumbs
            className="mb-0"
            items={[
              { label: article.journalTitle, to: `/journals/${article.journalSlug}` },
              {
                label: `Vol ${article.volume}, Issue ${article.issue}`,
                to: `/journals/${article.journalSlug}/issues`,
              },
              { label: article.articleType },
            ]}
          />
        </div>
      </div>

      {/* Main 3-Column Scholarly Reading Layout */}
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Sticky Outline (2 cols) */}
          <aside className="hidden lg:sticky lg:top-28 lg:col-span-2 lg:block">
            <TableOfContents sections={tocSections} />
          </aside>

          {/* Center 680px Reading Column (7 cols) */}
          <article
            id="reading-column"
            className={`mx-auto w-full max-w-reading lg:col-span-7 ${readingClasses}`}
          >
            <header className="mb-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{article.accessModel}</span>
                </span>
                <span className="text-xs font-medium text-muted">
                  {article.articleType}
                </span>
                <span className="text-border">•</span>
                <span className="text-xs text-muted">
                  Published: {article.publishedDate}
                </span>
              </div>

              <h1 className="font-sans text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.25rem]">
                {article.title}
              </h1>

              {/* Authors with ORCID iD badges */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink">
                {article.authors.map((author, idx) => (
                  <div key={author.authorSlug} className="flex items-center gap-1.5">
                    <Link
                      to={`/authors/${author.authorSlug}`}
                      className="font-medium hover:underline decoration-lime decoration-2 underline-offset-4"
                    >
                      {author.name}
                    </Link>
                    <sup className="text-muted">{idx + 1}</sup>
                    {author.orcidDemo && (
                      <span
                        title={`ORCID (Demo): ${author.orcidDemo}`}
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[9px] font-bold text-ink"
                      >
                        iD
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-3 space-y-1 text-xs text-muted">
                {article.authors.map((author, idx) => (
                  <p key={author.authorSlug}>
                    <sup>{idx + 1}</sup> {author.affiliation}
                    {author.isCorresponding ? ' · Corresponding Author' : ''}
                  </p>
                ))}
              </div>

              <div className="mt-4">
                <DOIComponent doi={article.sampleDoi} />
              </div>
            </header>

            <Tabs
              ariaLabel="Article reading sections"
              activeId={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  id: 'abstract',
                  label: 'Abstract',
                  content: (
                    <div className="space-y-6">
                      <section
                        id="abstract"
                        className="rounded-card border border-border bg-surface p-6"
                      >
                        <h2 className="mb-3 text-lg font-bold text-ink">
                          Abstract
                        </h2>
                        <p className="reading-abstract font-editorial text-[17px] leading-[27px] text-ink">
                          {article.abstract}
                        </p>
                      </section>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs font-medium text-muted">
                          Keywords:
                        </span>
                        {article.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-ink"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'full-text',
                  label: 'Full Text',
                  content: (
                    <div className="space-y-8">
                      <section
                        id="abstract"
                        className="scroll-mt-28 rounded-card border border-border bg-surface p-6"
                      >
                        <h2 className="mb-3 text-lg font-bold text-ink">
                          Abstract
                        </h2>
                        <p className="reading-abstract font-editorial text-[17px] leading-[27px] text-ink">
                          {article.abstract}
                        </p>
                      </section>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs font-medium text-muted">
                          Keywords:
                        </span>
                        {article.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-ink"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>

                      <div className="reading-prose space-y-10">
                        {article.sections.map((section, sIdx) => (
                          <section
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-28"
                          >
                            <h2 className="mb-4 text-2xl font-bold text-ink">
                              {section.heading}
                            </h2>
                            <div className="space-y-4 font-editorial text-[17px] leading-[27px] text-ink">
                              {section.paragraphs.map((p, pIdx) => (
                                <p key={pIdx}>{p}</p>
                              ))}
                            </div>

                            {sIdx === 1 && article.figures[0] && (
                              <figure className="my-8 rounded-card border border-border bg-page p-4 shadow-ambient">
                                <div className="mb-3 overflow-hidden rounded-lg border border-border">
                                  <ArticleDiagramSvg
                                    diagramType={article.figures[0].diagramType}
                                    title={article.figures[0].caption}
                                    number={article.figures[0].number}
                                  />
                                </div>
                                <figcaption className="text-xs leading-relaxed text-muted">
                                  <strong className="text-ink">
                                    {article.figures[0].number}.
                                  </strong>{' '}
                                  {article.figures[0].caption}
                                </figcaption>
                              </figure>
                            )}
                          </section>
                        ))}

                        {/* References */}
                        <section
                          id="references"
                          className="scroll-mt-28 border-t border-border pt-6"
                        >
                          <h2 className="mb-4 text-2xl font-bold text-ink">
                            References
                          </h2>
                          <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted">
                            {article.references.map((ref, idx) => (
                              <li key={idx}>{ref}</li>
                            ))}
                          </ol>
                        </section>

                        {/* Cited By Card */}
                        <section className="rounded-card border border-border bg-surface p-6">
                          <div className="mb-2 flex items-center justify-between">
                            <h3 className="text-base font-bold text-ink">
                              Cited by ({article.metrics.citations} Demo Citations)
                            </h3>
                            <button
                              type="button"
                              onClick={() => setActiveTab('metrics')}
                              className="text-xs font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                            >
                              View metrics
                            </button>
                          </div>
                          <p className="text-xs text-muted">
                            Simulated demonstration record · {article.metrics.label}.
                          </p>
                        </section>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'figures',
                  label: 'Figures & Tables',
                  count: article.figures.length + article.tables.length,
                  content: (
                    <div className="space-y-6">
                      {article.figures.map((fig) => (
                        <figure
                          key={fig.id}
                          className="rounded-card border border-border bg-page p-4 shadow-ambient"
                        >
                          <ArticleDiagramSvg
                            diagramType={fig.diagramType}
                            title={fig.caption}
                            number={fig.number}
                          />
                          <figcaption className="mt-3 text-xs leading-relaxed text-muted">
                            <strong className="text-ink">{fig.number}.</strong>{' '}
                            {fig.caption}
                          </figcaption>
                        </figure>
                      ))}
                      {article.tables.map((tbl) => (
                        <div
                          key={tbl.id}
                          className="scholarly-table-container rounded-card border border-border bg-page p-4"
                        >
                          <p className="mb-3 text-xs font-bold text-ink">
                            {tbl.number}: {tbl.caption}
                          </p>
                          <table>
                            <thead className="bg-surface text-left text-xs font-bold text-ink">
                              <tr>
                                {tbl.headers.map((h) => (
                                  <th key={h} scope="col" className="px-3 py-2">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border text-xs text-ink">
                              {tbl.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      data-label={tbl.headers[cIdx]}
                                      className="px-3 py-2"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  id: 'references',
                  label: 'References',
                  count: article.references.length,
                  content: (
                    <ol className="list-decimal space-y-3 rounded-card border border-border bg-surface p-6 pl-9 text-sm leading-relaxed text-charcoal">
                      {article.references.map((ref, idx) => (
                        <li key={idx}>{ref}</li>
                      ))}
                    </ol>
                  ),
                },
                {
                  id: 'metrics',
                  label: 'Metrics',
                  content: (
                    <div className="space-y-6">
                      <ArticleMetrics
                        metrics={article.metrics}
                        history={article.history}
                      />
                      <CitationBlock item={citationInput} />
                    </div>
                  ),
                },
              ]}
            />
          </article>

          {/* Right Sticky Action Rail (3 cols) */}
          <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-3">
            <div className="space-y-3 rounded-card border border-border bg-page p-5 shadow-ambient">
              <Link
                to={`/articles/${article.slug}/pdf`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download / View PDF</span>
              </Link>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCiteModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink px-4 py-2 text-xs font-bold text-ink hover:bg-surface"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cite</span>
                </button>
                <ShareButton
                  title={article.title}
                  url={`/articles/${article.slug}`}
                  doi={article.sampleDoi}
                />
                <button
                  type="button"
                  onClick={handleSave}
                  aria-pressed={isSaved}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                    isSaved
                      ? 'border-ink bg-lime text-ink'
                      : 'border-ink text-ink hover:bg-surface'
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${isSaved ? 'fill-ink' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    showToast({
                      title: 'Citation Alert Enabled (Demo)',
                      message: `Simulated updates enabled for ${article.sampleDoi}.`,
                      variant: 'info',
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink px-4 py-2 text-xs font-bold text-ink hover:bg-surface"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Alerts</span>
                </button>
              </div>
            </div>

            {/* Reading Preferences Card (Stitch article_reading_view) */}
            <div className="space-y-4 rounded-card border border-border bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">Reading Preferences</h2>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Text Size</span>
                <div className="inline-flex items-center rounded-full border border-border bg-page p-1">
                  <button
                    type="button"
                    onClick={() => setTextSize('standard')}
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${
                      readingPrefs.textSize === 'standard'
                        ? 'bg-lime font-bold text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    A
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextSize('large')}
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${
                      readingPrefs.textSize === 'large'
                        ? 'bg-lime font-bold text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <div>
                  <p className="text-xs font-bold text-ink">Dyslexia-Friendly</p>
                  <p className="text-[11px] text-muted">
                    Increased letter &amp; line spacing
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={readingPrefs.dyslexiaFriendly}
                  aria-label="Toggle dyslexia-friendly spacing"
                  onClick={toggleDyslexiaFriendly}
                  className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                    readingPrefs.dyslexiaFriendly ? 'bg-lime' : 'bg-border'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-page shadow-sm transition-transform ${
                      readingPrefs.dyslexiaFriendly
                        ? 'translate-x-5'
                        : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {relatedArticles.length > 0 && (
              <RelatedContent
                heading="Related Research"
                items={relatedArticles.map((r) => ({
                  entityType: 'Article',
                  title: r.title,
                  to: `/articles/${r.slug}`,
                  subtitle: `${r.journalTitle} (${r.year})`,
                  badge: r.articleType,
                }))}
              />
            )}
          </aside>
        </div>
      </div>

      <Modal
        isOpen={citeModalOpen}
        onClose={() => setCiteModalOpen(false)}
        title="Cite This Article"
        subtitle={article.title}
        size="lg"
      >
        <CitationBlock item={citationInput} />
      </Modal>
    </PageTransition>
  );
}

export default ArticleDetailPage;
