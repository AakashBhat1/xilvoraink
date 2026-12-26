import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  breadcrumbs?: BreadcrumbItem[];
  badge?: string;
  children?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  breadcrumbs,
  badge,
  children,
}: PageHeaderProps) {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs items={breadcrumbs} />
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl min-w-0">
            {(eyebrow || badge) && (
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                {eyebrow && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-page px-3.5 py-1 text-xs font-medium text-ink">
                    <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
                    <span>{eyebrow}</span>
                  </span>
                )}
                {badge && (
                  <span className="inline-flex items-center rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                    {badge}
                  </span>
                )}
              </div>
            )}

            <h1 className="font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3 font-sans text-base leading-relaxed text-muted sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>

          {children && (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PageHeader;
