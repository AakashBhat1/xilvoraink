import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown } from 'lucide-react';
import type { BookChapter } from '../../types/publishing';
import { DOIComponent } from './DOIComponent';

export interface ChapterCardProps {
  chapter: BookChapter;
}

export function ChapterCard({ chapter }: ChapterCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const abstractId = useId();

  return (
    <article className="min-w-0 rounded-card border border-border bg-page p-4 sm:p-5 transition-colors hover:border-secondary/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-editorial border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-navy">
            Chapter {chapter.chapterNumber}
          </span>
          <span
            className={`rounded-editorial border px-2 py-0.5 text-[11px] font-semibold ${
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
      </div>

      <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy break-words">
        <Link
          to={`/chapters/${chapter.slug}`}
          className="transition-colors hover:text-primary hover:underline"
        >
          {chapter.title}
        </Link>
      </h3>

      <p className="mt-1.5 text-sm text-ink">
        {chapter.authors.map((author, idx) => (
          <span key={author.authorSlug}>
            {idx > 0 && ', '}
            <Link
              to={`/authors/${author.authorSlug}`}
              className="font-medium hover:text-primary hover:underline"
            >
              {author.name}
            </Link>
          </span>
        ))}
      </p>

      <p className="mt-1.5 flex min-w-0 items-start gap-1.5 text-xs text-muted">
        <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 break-words">
          In{' '}
          <Link
            to={`/books/${chapter.bookSlug}`}
            className="font-semibold text-primary hover:underline"
          >
            {chapter.bookTitle}
          </Link>
        </span>
      </p>

      <div className="mt-2.5">
        <DOIComponent doi={chapter.sampleDoi} compact />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          aria-expanded={previewOpen}
          aria-controls={abstractId}
          onClick={() => setPreviewOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <span>{previewOpen ? 'Hide Abstract' : 'Preview Abstract'}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              previewOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <Link
          to={`/chapters/${chapter.slug}`}
          className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-primary hover:underline"
        >
          Read Chapter Details →
        </Link>
      </div>

      {previewOpen && (
        <div
          id={abstractId}
          className="mt-2 rounded-editorial border border-border bg-surface p-3.5 font-editorial text-sm leading-relaxed text-ink"
        >
          {chapter.abstract}
        </div>
      )}
    </article>
  );
}

export default ChapterCard;
