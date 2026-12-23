import { Link } from 'react-router-dom';
import { Calendar, FileText, MapPin } from 'lucide-react';
import type { ConferenceProceedings } from '../../types/publishing';
import { DOIComponent } from './DOIComponent';

export interface ProceedingsCardProps {
  proceedings: ConferenceProceedings;
}

export function ProceedingsCard({ proceedings }: ProceedingsCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col justify-between rounded-card border border-border bg-page p-4 sm:p-5 transition-colors hover:border-secondary/60">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-editorial bg-navy px-2.5 py-0.5 text-xs font-bold tracking-wide text-white">
              {proceedings.acronym}
            </span>
            <span
              className={`rounded-editorial border px-2 py-0.5 text-[11px] font-semibold ${
                proceedings.accessModel === 'Open Access'
                  ? 'border-success/40 bg-success/10 text-success'
                  : 'border-primary/30 bg-lightBlue text-primary'
              }`}
            >
              {proceedings.accessModel}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-editorial border border-border bg-surface px-2 py-0.5 text-xs font-semibold text-navy">
            <FileText className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{proceedings.papers.length} Papers</span>
          </span>
        </div>

        <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy break-words">
          <Link
            to={`/proceedings/${proceedings.slug}`}
            className="transition-colors hover:text-primary hover:underline"
          >
            {proceedings.title}
          </Link>
        </h3>

        <p className="mt-1 text-xs font-medium text-muted">
          {proceedings.conferenceName}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{proceedings.location}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{proceedings.dates}</span>
          </span>
        </div>

        <p className="mt-2 text-xs text-ink">
          <span className="font-semibold text-muted">Editors: </span>
          {proceedings.editors.map((editor, idx) => (
            <span key={editor.authorSlug}>
              {idx > 0 && ', '}
              <Link
                to={`/authors/${editor.authorSlug}`}
                className="font-medium hover:text-primary hover:underline"
              >
                {editor.name}
              </Link>
            </span>
          ))}
        </p>

        <p className="mt-2 text-xs text-muted break-words">
          <span className="font-semibold text-ink">Sample ISBN (Demo):</span>{' '}
          <code className="font-mono text-navy break-all">{proceedings.sampleIsbn}</code>
        </p>

        <div className="mt-2">
          <DOIComponent doi={proceedings.sampleDoi} compact />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted">Year: {proceedings.year}</span>
        <Link
          to={`/proceedings/${proceedings.slug}`}
          className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-primary hover:underline"
        >
          Explore Proceedings →
        </Link>
      </div>
    </article>
  );
}

export default ProceedingsCard;
