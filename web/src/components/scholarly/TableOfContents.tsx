import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';

export interface TableOfContentsSection {
  id: string;
  label: string;
  level?: 1 | 2;
}

export interface TableOfContentsProps {
  sections: TableOfContentsSection[];
  activeId?: string;
}

export function TableOfContents({
  sections,
  activeId: controlledActiveId,
}: TableOfContentsProps) {
  const [observedId, setObservedId] = useState<string>(
    sections[0]?.id ?? '',
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeSectionId = controlledActiveId ?? observedId;

  useEffect(() => {
    if (controlledActiveId !== undefined || sections.length === 0) {
      return;
    }

    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length > 0) {
          setObservedId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -68% 0px',
        threshold: 0,
      },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections, controlledActiveId]);

  if (sections.length === 0) {
    return null;
  }

  const handleAnchorClick = (id: string) => {
    setObservedId(id);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const renderLinks = () => (
    <ol className="space-y-1">
      {sections.map((section) => {
        const isActive = activeSectionId === section.id;
        const isNested = section.level === 2;
        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault();
                handleAnchorClick(section.id);
              }}
              className={`block border-l-2 py-1.5 text-sm leading-snug transition-colors ${
                isNested ? 'pl-6 text-xs' : 'pl-4'
              } ${
                isActive
                  ? 'border-lime font-bold text-ink'
                  : 'border-transparent text-muted hover:border-border hover:text-ink'
              }`}
            >
              {section.label}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <nav
      aria-label="Table of Contents"
      className="lg:sticky lg:top-24 rounded-card border border-border bg-page"
    >
      {/* Mobile collapsible header */}
      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-toc-list"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 bg-surface px-4 py-3 text-left text-sm font-bold text-ink"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-olive" aria-hidden="true" />
            <span>Article Outline ({sections.length})</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted transition-transform ${
              mobileOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
        {mobileOpen && (
          <div id="mobile-toc-list" className="border-t border-border p-3">
            {renderLinks()}
          </div>
        )}
      </div>

      {/* Desktop sticky outline */}
      <div className="hidden lg:block">
        <div className="border-b border-border bg-surface px-4 py-3">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <List className="h-4 w-4 text-olive" aria-hidden="true" />
            <span>Article Outline</span>
          </h2>
        </div>
        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto p-3">
          {renderLinks()}
        </div>
      </div>
    </nav>
  );
}

export default TableOfContents;
