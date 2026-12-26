import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, FileText } from 'lucide-react';

const SELECTOR_OPTIONS = [
  {
    category: 'book' as const,
    title: 'Academic Book Proposal',
    badge: 'Monographs, Textbooks & Edited Volumes',
    description:
      'Submit a 9-step proposal covering book specifications, contributor roster, annotated table of contents, market comparison, sample chapters, and declarations.',
    to: '/submit-proposal/book',
    guideTo: '/proposal-guidelines/books',
    icon: BookOpen,
  },
  {
    category: 'journal' as const,
    title: 'New Journal Launch / Transfer',
    badge: 'New Titles, Society & Institutional Journals',
    description:
      'Propose a scholarly journal including aims & scope, Editor-in-Chief and editorial board roster, peer-review model, 3-year operational plan, and sustainability outline.',
    to: '/submit-proposal/journal',
    guideTo: '/proposal-guidelines/journals',
    icon: FileText,
  },
  {
    category: 'conference' as const,
    title: 'Conference Proceedings Proposal',
    badge: 'International Conferences, Symposia & Workshops',
    description:
      'Submit a 10-step partnership dossier covering conference timeline, organizing/program committee, technical tracks, review methodology, and ethics protocols.',
    to: '/submit-proposal/conference',
    guideTo: '/proposal-guidelines/conference-proceedings',
    icon: CalendarDays,
  },
];

export function ProposalTypeSelector() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {SELECTOR_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        return (
          <article
            key={opt.category}
            className="ambient-card flex flex-col justify-between rounded-card border border-border bg-page p-6 transition-colors hover:border-ink"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-surface-soft px-3 py-1 text-[11px] font-semibold text-charcoal">
                  {opt.badge}
                </span>
              </div>
              <h2 className="mt-5 text-xl font-bold text-ink">{opt.title}</h2>
              <p className="mt-2 font-editorial text-sm leading-relaxed text-charcoal">
                {opt.description}
              </p>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-border pt-4">
              <Link
                to={opt.to}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <span>Start {opt.title.split(' ')[0]} Proposal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={opt.guideTo}
                className="inline-flex min-h-[38px] w-full items-center justify-center rounded-full border border-border px-4 text-xs font-semibold text-ink hover:border-ink"
              >
                Read Category Guidelines →
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
