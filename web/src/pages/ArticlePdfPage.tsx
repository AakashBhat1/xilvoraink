import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  FileText,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCatalogueRecord } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { ErrorState } from '../components/common/ErrorState';
import { DOIComponent } from '../components/scholarly/DOIComponent';

export function ArticlePdfPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const article = useCatalogueRecord('articles', slug);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  usePageSeo({
    title: article
      ? `PDF Proof View — ${article.title}`
      : 'Article Proof Not Found',
    description: article
      ? `Printable scholarly article proof and structured PDF preview for ${article.title}.`
      : 'The requested article PDF preview could not be found.',
    canonicalPath: `/articles/${slug}/pdf`,
    ogType: 'article',
  });

  if (!article) {
    return (
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="Article Proof Not Found"
          message={`No demonstration article proof matches "${slug}".`}
          homeTo="/articles"
        />
      </div>
    );
  }

  const handleDownloadSampleProof = () => {
    const content = [
      `XILVORA INK — DEMONSTRATION ARTICLE PROOF (CLIENT-SIDE PREVIEW)`,
      `==================================================================`,
      `Journal: ${article.journalTitle} · Vol. ${article.volume}, Issue ${article.issue} (${article.year}), pp. ${article.pages}`,
      `Sample DOI: ${article.sampleDoi} | Access: ${article.accessModel} (${article.license})`,
      ``,
      `TITLE: ${article.title}`,
      `AUTHORS: ${article.authors.map((a) => `${a.name} (${a.affiliation})`).join('; ')}`,
      ``,
      `ABSTRACT:`,
      article.abstract,
      ``,
      ...article.sections.flatMap((sec) => [
        sec.heading.toUpperCase(),
        ...sec.paragraphs,
        '',
      ]),
      `NOTE: This file is generated client-side strictly for UI demonstration.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${article.slug}-demo-proof.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedNotice(true);
  };

  return (
    <div className="min-h-screen bg-surface pb-16">
      {/* Sticky PDF Viewer Toolbar */}
      <div className="sticky top-[73px] z-30 border-b border-border bg-ink text-page">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/articles/${article.slug}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-page hover:border-lime hover:text-lime"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Article HTML</span>
            </Link>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs font-medium text-dark-muted">
                {article.journalTitle} · Demo PDF Proof
              </p>
              <p className="truncate text-sm font-semibold text-page">
                {article.title}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-dark-surface px-1.5 py-1">
              <button
                type="button"
                onClick={() => setZoomPercent((z) => Math.max(80, z - 10))}
                aria-label="Zoom out preview"
                className="rounded-full p-1.5 text-page hover:bg-white/10"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-2 text-xs font-semibold tabular-nums">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() => setZoomPercent((z) => Math.min(125, z + 10))}
                aria-label="Zoom in preview"
                className="rounded-full p-1.5 text-page hover:bg-white/10"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-page hover:border-lime hover:text-lime"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSampleProof}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-semibold text-ink hover:bg-lime-hover"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Sample Proof</span>
            </button>
          </div>
        </div>
      </div>

      {downloadedNotice && (
        <div
          role="status"
          className="mx-auto mt-4 max-w-4xl rounded-full border border-ink/20 bg-lime px-5 py-2.5 text-center text-xs font-semibold text-ink"
        >
          Client-side demonstration proof text file generated and downloaded ({article.slug}-demo-proof.txt).
        </div>
      )}

      {/* Paper Canvas */}
      <div className="mx-auto mt-8 max-w-4xl px-4 sm:px-6">
        <article
          className="ambient-card rounded-card border border-border bg-page p-8 shadow-ambient sm:p-12"
          style={{ fontSize: `${zoomPercent}%` }}
        >
          <header className="border-b-2 border-ink pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-ink">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xilvora Ink Typeset Proof (Demonstration)</span>
              </span>
              <span>
                {article.journalTitle} · Vol. {article.volume}, Issue {article.issue} ({article.year})
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                {article.articleType}
              </span>
              <span className="rounded-full bg-surface-soft px-3 py-0.5 text-xs font-medium text-ink">
                {article.accessModel} · {article.license}
              </span>
            </div>

            <h1 className="mt-4 font-editorial text-2xl font-medium leading-tight text-ink sm:text-3xl">
              {article.title}
            </h1>

            <p className="mt-3 text-sm text-charcoal">
              {article.authors.map((a) => `${a.name} (${a.affiliation})`).join(' · ')}
            </p>

            <div className="mt-4">
              <DOIComponent doi={article.sampleDoi} />
            </div>
          </header>

          <section className="mt-6 rounded-card bg-surface p-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
              Abstract
            </h2>
            <p className="mt-2 font-editorial text-base leading-relaxed text-ink">
              {article.abstract}
            </p>
          </section>

          <div className="mt-8 space-y-6 font-editorial text-base leading-relaxed text-charcoal">
            {article.sections.map((section) => (
              <section key={section.id} id={`pdf-${section.id}`}>
                <h2 className="font-sans text-lg font-bold text-ink">
                  {section.heading}
                </h2>
                <div className="mt-2 space-y-3">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <footer className="mt-10 border-t border-border pt-6 text-xs text-muted">
            <p>
              Demonstration PDF/Typeset Preview · Pages {article.pages} · Received {article.history.received} · Accepted {article.history.accepted} · Published {article.publishedDate}.
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}

export default ArticlePdfPage;
