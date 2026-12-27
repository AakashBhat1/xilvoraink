import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  ChevronDown,
  FileText,
  Quote,
} from 'lucide-react';
import type { Article } from '../../types/publishing';
import type { CitationInput } from '../../types/search';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { DOIComponent } from './DOIComponent';
import { CitationBlock } from './CitationBlock';
import { Modal } from '../common/Modal';

export interface ArticleCardProps {
  article: Article;
  showAbstractToggle?: boolean;
  compact?: boolean;
}

function getAccessBadgeClass(accessModel: Article['accessModel']): string {
  switch (accessModel) {
    case 'Open Access':
      return 'bg-lime text-ink font-bold';
    case 'Hybrid OA':
      return 'border border-border bg-surface text-ink font-medium';
    default:
      return 'bg-surface text-muted font-medium';
  }
}

export function ArticleCard({
  article,
  showAbstractToggle = true,
  compact = false,
}: ArticleCardProps) {
  const { isSaved: isItemSaved, toggleSaved } = useLibrary();
  const isSaved = isItemSaved('article', article.slug);
  const { showToast } = useToast();
  const [abstractOpen, setAbstractOpen] = useState(false);
  const [citeModalOpen, setCiteModalOpen] = useState(false);
  const abstractId = useId();

  const handleToggleSave = () => {
    const authorsLabel = article.authors.map((a) => a.name).join(', ');
    const nextState = toggleSaved({
      entityType: 'article',
      slug: article.slug,
      title: article.title,
      url: `/articles/${article.slug}`,
      authorsLabel,
      year: article.year,
      sampleDoi: article.sampleDoi,
    });
    if (nextState === undefined) return;

    showToast({
      title: nextState ? 'Saved to Reading List' : 'Removed from Reading List',
      message: article.title,
      variant: nextState ? 'success' : 'info',
    });
  };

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

  return (
    <article
      className={`min-w-0 rounded-card border border-border bg-page shadow-ambient transition-colors hover:border-ink ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-0.5 text-[11px] ${getAccessBadgeClass(
              article.accessModel,
            )}`}
          >
            {article.accessModel}
          </span>
          <span className="text-xs font-medium text-muted">
            {article.articleType}
          </span>
          <span className="text-border" aria-hidden="true">•</span>
          <span className="text-xs text-muted">
            Published: {article.publishedDate}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink"
          title="Simulated Citation Metric (Demo)"
        >
          <span className="h-2 w-2 rounded-full bg-lime border border-ink/30" />
          <span>{article.metrics.citations} cit. (Demo)</span>
        </span>
      </div>

      <h3
        className={`mt-2.5 font-editorial font-medium leading-snug text-ink break-words ${
          compact ? 'text-lg' : 'text-[20px] leading-[26px]'
        }`}
      >
        <Link
          to={`/articles/${article.slug}`}
          className="hover:underline decoration-lime decoration-2 underline-offset-4"
        >
          {article.title}
        </Link>
      </h3>

      <p className="mt-2 text-sm text-muted">
        {article.authors.map((author, idx) => (
          <span key={author.authorSlug}>
            {idx > 0 && ', '}
            <Link
              to={`/authors/${author.authorSlug}`}
              className="text-ink hover:underline"
            >
              {author.name}
            </Link>
          </span>
        ))}
      </p>

      <p className="mt-1 text-xs text-muted">
        <Link
          to={`/journals/${article.journalSlug}`}
          className="font-semibold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
        >
          {article.journalTitle}
        </Link>{' '}
        · Vol. {article.volume}, Issue {article.issue} ({article.year}), pp.{' '}
        {article.pages}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {showAbstractToggle && (
            <button
              type="button"
              aria-expanded={abstractOpen}
              aria-controls={abstractId}
              onClick={() => setAbstractOpen((prev) => !prev)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-border px-3.5 py-1 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <span>Abstract</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  abstractOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          )}

          <Link
            to={`/articles/${article.slug}/pdf`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink px-3.5 py-1 text-xs font-bold text-ink transition-colors hover:bg-surface"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF</span>
          </Link>

          <Link
            to={`/articles/${article.slug}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-lime px-4 py-1 text-xs font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            <span>HTML</span>
          </Link>

          <button
            type="button"
            onClick={() => setCiteModalOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-ink hover:text-ink"
          >
            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cite</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={isSaved}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              isSaved
                ? 'border-ink bg-surface font-bold text-ink'
                : 'border-border text-muted hover:border-ink hover:text-ink'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isSaved ? 'fill-ink text-ink' : ''}`}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <DOIComponent doi={article.sampleDoi} compact />
      </div>

      {showAbstractToggle && abstractOpen && (
        <div
          id={abstractId}
          className="mt-4 rounded-card border border-border bg-surface p-4 font-editorial text-sm leading-relaxed text-ink"
        >
          {article.abstract}
        </div>
      )}

      <Modal
        isOpen={citeModalOpen}
        onClose={() => setCiteModalOpen(false)}
        title="Cite This Article"
        subtitle={article.title}
        size="lg"
      >
        <CitationBlock item={citationInput} />
      </Modal>
    </article>
  );
}

export default ArticleCard;
