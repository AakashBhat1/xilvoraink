import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookOpen } from 'lucide-react';
import { findBySlug, useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { CitationInput } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ErrorState } from '../components/common/ErrorState';
import { DOIComponent } from '../components/scholarly/DOIComponent';
import { PublicationMetadata } from '../components/scholarly/PublicationMetadata';
import { CitationBlock } from '../components/scholarly/CitationBlock';
import { DownloadButton } from '../components/scholarly/DownloadButton';
import { ShareButton } from '../components/scholarly/ShareButton';

export function ChapterDetailPage() {
  const [allBooks, allSubjects] = useCatalogues('books', 'subjects');
  const { slug = '', chapter: chapterParam } = useParams<{
    slug?: string;
    chapter?: string;
  }>();
  const resolvedSlug = chapterParam ?? slug;
  const chapter = useCatalogueRecord('chapters', resolvedSlug);
  const { recordView, isSaved, toggleSaved } = useLibrary();
  const { showToast } = useToast();

  usePageSeo({
    title: chapter ? chapter.title : 'Chapter Not Found',
    description: chapter
      ? chapter.abstract.slice(0, 160)
      : 'The requested book chapter could not be located in the Xilvora Ink demonstration catalog.',
    canonicalPath: chapterParam
      ? `/books/${slug}/chapters/${chapterParam}`
      : `/chapters/${slug}`,
    ogType: chapter ? 'article' : 'website',
  });

  useEffect(() => {
    if (!chapter) return;
    recordView({
      entityType: 'chapter',
      slug: chapter.slug,
      title: chapter.title,
      url: `/chapters/${chapter.slug}`,
      subtitle: `${chapter.bookTitle} · Chapter ${chapter.chapterNumber} (${chapter.year})`,
    });
  }, [chapter, recordView]);

  if (!chapter) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Book Chapter Not Found"
          message={`No book chapter matching "${slug}" exists in the Xilvora Ink demonstration catalog.`}
          homeTo="/chapters"
        />
      </div>
    );
  }

  const parentBook = findBySlug(allBooks, chapter.bookSlug);
  const saved = isSaved('chapter', chapter.slug);

  const citationInput: CitationInput = {
    id: chapter.id,
    entityType: 'chapter',
    title: chapter.title,
    authors: chapter.authors.map((a) => a.name),
    year: chapter.year,
    journalOrBookTitle: chapter.bookTitle,
    pages: chapter.pages,
    publisher: 'Xilvora Ink (Demo)',
    sampleDoi: chapter.sampleDoi,
    sampleIsbn: parentBook?.sampleIsbn,
    urlPath: `/chapters/${chapter.slug}`,
  };

  const handleToggleSave = () => {
    const nextState = toggleSaved({
      entityType: 'chapter',
      slug: chapter.slug,
      title: chapter.title,
      url: `/chapters/${chapter.slug}`,
      authorsLabel: chapter.authors.map((a) => a.name).join(', '),
      year: chapter.year,
      sampleDoi: chapter.sampleDoi,
    });
    if (nextState === undefined) return;
    showToast({
      title: nextState ? 'Saved to Reading List' : 'Removed from Reading List',
      message: chapter.title,
      variant: nextState ? 'success' : 'info',
    });
  };

  const buildChapterExport = () =>
    [
      'XILVORA INK — BOOK CHAPTER RECORD (DEMONSTRATION)',
      '==================================================',
      `Chapter ${chapter.chapterNumber}: ${chapter.title}`,
      `Parent Volume: ${chapter.bookTitle}`,
      `Authors: ${chapter.authors.map((a) => `${a.name} (${a.affiliation})`).join('; ')}`,
      `Pages: ${chapter.pages} | Year: ${chapter.year}`,
      `Sample DOI (Demo): ${chapter.sampleDoi}`,
      '',
      'ABSTRACT',
      chapter.abstract,
      '',
      'OPENING EXCERPT',
      chapter.previewExcerpt,
    ].join('\n');

  const metadataRows = [
    {
      label: 'Parent Book',
      value: (
        <Link
          to={`/books/${chapter.bookSlug}`}
          className="font-semibold text-primary hover:underline"
        >
          {chapter.bookTitle}
        </Link>
      ),
    },
    { label: 'Chapter Number', value: `Chapter ${chapter.chapterNumber}` },
    { label: 'Page Range', value: `pp. ${chapter.pages}` },
    { label: 'Publication Year', value: String(chapter.year) },
    { label: 'Access Model', value: chapter.accessModel },
    {
      label: 'Sample DOI (Demo)',
      value: <code className="font-mono text-navy">{chapter.sampleDoi}</code>,
    },
  ];

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Books', to: '/books' },
              { label: chapter.bookTitle, to: `/books/${chapter.bookSlug}` },
              { label: `Chapter ${chapter.chapterNumber}` },
            ]}
          />

          <div className="mt-4 max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-editorial border border-border bg-white px-2.5 py-0.5 text-xs font-semibold text-navy">
                Chapter {chapter.chapterNumber}
              </span>
              <span
                className={`rounded-editorial border px-2.5 py-0.5 text-xs font-semibold ${
                  chapter.accessModel === 'Open Access'
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-primary/30 bg-lightBlue text-primary'
                }`}
              >
                {chapter.accessModel}
              </span>
              <span className="text-xs text-muted">
                {chapter.year} · pp. {chapter.pages}
              </span>
            </div>

            <h1 className="font-serif text-2xl font-bold leading-tight text-navy sm:text-3xl">
              {chapter.title}
            </h1>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {chapter.authors.map((author) => (
                <div key={author.authorSlug}>
                  <Link
                    to={`/authors/${author.authorSlug}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {author.name}
                  </Link>
                  <p className="text-xs text-muted">{author.affiliation}</p>
                </div>
              ))}
            </div>

            <DOIComponent doi={chapter.sampleDoi} />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <DownloadButton
                title={chapter.title}
                formatLabel="Chapter Preview TXT"
                filename={`${chapter.slug}-preview.txt`}
                fileContentGenerator={buildChapterExport}
              />

              <button
                type="button"
                onClick={handleToggleSave}
                aria-pressed={saved}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-editorial border px-4 py-2 text-sm font-semibold transition-colors ${
                  saved
                    ? 'border-primary bg-lightBlue text-primary'
                    : 'border-border bg-white text-ink hover:border-primary hover:text-primary'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${saved ? 'fill-primary text-primary' : ''}`}
                  aria-hidden="true"
                />
                <span>{saved ? 'Saved' : 'Save Chapter'}</span>
              </button>

              <ShareButton title={chapter.title} doi={chapter.sampleDoi} />

              <Link
                to={`/books/${chapter.bookSlug}#chapter-${chapter.id}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>View in Parent Book</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-6 lg:col-span-8">
            <PublicationMetadata
              caption="Chapter Bibliographic Record"
              rows={metadataRows}
            />

            <section className="rounded-card border border-border bg-white p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-navy">
                Abstract
              </h2>
              <p className="mt-3 editorial-prose text-base">{chapter.abstract}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {chapter.keywords.map((kw) => (
                  <Link
                    key={kw}
                    to={`/search?q=${encodeURIComponent(kw)}`}
                    className="rounded-editorial border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            </section>

            <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-2 text-primary">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Chapter Preview Excerpt (Demo)
                </span>
              </div>
              <h2 className="mt-2 font-serif text-xl font-bold text-navy">
                Opening Section Excerpt
              </h2>
              <p className="mt-3 editorial-prose text-base">
                {chapter.previewExcerpt}
              </p>
            </section>

            <CitationBlock item={citationInput} />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-card border border-border bg-white p-5">
              <h2 className="font-serif text-base font-bold text-navy">
                Parent Volume
              </h2>
              <p className="mt-2 font-serif text-lg font-bold text-primary">
                <Link to={`/books/${chapter.bookSlug}`} className="hover:underline">
                  {chapter.bookTitle}
                </Link>
              </p>
              {parentBook && (
                <p className="mt-1 text-xs text-muted">
                  {parentBook.bookType} · {parentBook.edition} · Sample ISBN:{' '}
                  {parentBook.sampleIsbn}
                </p>
              )}
              <Link
                to={`/books/${chapter.bookSlug}`}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-editorial bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-secondary"
              >
                Explore Full Book & Formats
              </Link>
            </div>

            <div className="rounded-card border border-border bg-surface p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
                Subject Areas
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {chapter.subjectSlugs.map((subSlug) => {
                  const sub = findBySlug(allSubjects, subSlug);
                  return (
                    <Link
                      key={subSlug}
                      to={`/subjects/${subSlug}`}
                      className="rounded-editorial border border-border bg-white px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:text-primary"
                    >
                      {sub?.name ?? subSlug}
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default ChapterDetailPage;
