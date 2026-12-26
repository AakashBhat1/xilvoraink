import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  Bot,
  BrainCircuit,
  Briefcase,
  CircuitBoard,
  Cog,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  HeartPulse,
  Layers,
  Leaf,
  Scale,
  Server,
  Sigma,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Subject } from '../../types/publishing';

export interface SubjectCardProps {
  subject: Subject;
  variant?: 'compact' | 'detailed';
}

const SUBJECT_ICON_MAP: Record<string, LucideIcon> = {
  BrainCircuit,
  Cpu,
  Cog,
  BarChart3,
  Bot,
  Server,
  CircuitBoard,
  Sigma,
  Atom,
  FlaskConical,
  Layers,
  Leaf,
  HeartPulse,
  Users,
  Briefcase,
  TrendingUp,
  BookOpen,
  Dna,
  Scale,
  Globe,
};

export function SubjectCard({
  subject,
  variant = 'compact',
}: SubjectCardProps) {
  const IconComponent = SUBJECT_ICON_MAP[subject.iconName] ?? BookOpen;
  const isDetailed = variant === 'detailed';

  if (!isDetailed) {
    return (
      <Link
        to={`/subjects/${subject.slug}`}
        className="group flex items-center justify-between gap-3 rounded-card border border-border bg-page p-5 shadow-ambient transition-all hover:border-ink"
      >
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface text-ink transition-colors group-hover:bg-lime">
            <IconComponent className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-sans text-base font-medium text-ink">
              {subject.name}
            </h3>
            <p className="text-xs text-muted">
              {subject.demoCounts.journals} Journals · {subject.demoCounts.books} Books (Demo)
            </p>
          </div>
        </div>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-ink"
          aria-hidden="true"
        />
      </Link>
    );
  }

  return (
    <article className="group flex h-full min-w-0 flex-col justify-between rounded-card border border-border bg-page p-5 shadow-ambient transition-colors hover:border-ink">
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface text-ink transition-colors group-hover:bg-lime">
            <IconComponent className="h-5 w-5" aria-hidden="true" />
          </span>

          <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
            Demo Portal
          </span>
        </div>

        <h3 className="mt-3 font-sans text-lg font-bold leading-snug text-ink break-words">
          <Link
            to={`/subjects/${subject.slug}`}
            className="hover:underline decoration-lime decoration-2 underline-offset-4"
          >
            {subject.name}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          {subject.shortDescription}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {subject.keyThemes.slice(0, 3).map((theme) => (
            <span
              key={theme}
              className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] text-charcoal"
            >
              {theme}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
        <span>
          {subject.demoCounts.journals} Journals · {subject.demoCounts.articles}{' '}
          Articles · {subject.demoCounts.books} Books
        </span>
        <Link
          to={`/subjects/${subject.slug}`}
          className="inline-flex min-h-[34px] items-center gap-1 font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
        >
          <span>Explore</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default SubjectCard;
