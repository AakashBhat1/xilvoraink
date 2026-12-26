import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface RelatedContentItem {
  entityType: string;
  title: string;
  subtitle: string;
  to: string;
  badge?: string;
}

export interface RelatedContentProps {
  heading?: string;
  items: RelatedContentItem[];
}

export function RelatedContent({
  heading = 'Related Publications',
  items,
}: RelatedContentProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={heading}
      className="rounded-card border border-border bg-page"
    >
      <div className="border-b border-border bg-surface px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-navy">
          {heading}
        </h2>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={`${item.entityType}-${item.to}`}>
            <Link
              to={item.to}
              className="group flex items-start justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface/70"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    {item.entityType}
                  </span>
                  {item.badge && (
                    <span className="rounded-editorial border border-border bg-lightBlue px-1.5 py-0.5 text-[11px] font-medium text-navy">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-serif text-sm font-semibold leading-snug text-ink group-hover:text-primary group-hover:underline">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-muted line-clamp-2">
                  {item.subtitle}
                </p>
              </div>
              <ArrowRight
                className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RelatedContent;
