import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';
import { SubjectCard } from '../components/scholarly/SubjectCard';
import { EmptyState } from '../components/common/EmptyState';

export function SubjectsDirectoryPage() {
  const [allArticles, allBooks, allJournals, allSubjects] = useCatalogues('articles', 'books', 'journals', 'subjects');
  usePageSeo({
    title: `Scholarly Subjects & Disciplines (${allSubjects.length} Portals)`,
    description:
      'Browse all Xilvora Ink academic disciplines spanning AI, Computer Science, Engineering, Natural Sciences, Medicine, Social Sciences, and Management.',
    canonicalPath: '/subjects',
    ogType: 'website',
  });

  const [filterText, setFilterText] = useState('');
  const searchId = useId();

  const filteredSubjects = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return allSubjects;
    return allSubjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.keyThemes.some((theme) => theme.toLowerCase().includes(q)),
    );
  }, [allSubjects, filterText]);

  return (
    <div>
      <PageHeader
        eyebrow="Subject Portals"
        badge={`${allSubjects.length} Canonical Disciplines · Demo Catalog`}
        title="Browse Scholarly Subjects & Disciplines"
        subtitle={`Explore curated journals, peer-reviewed articles, monographs, special issues, and open calls for papers across ${allSubjects.length} core research domains.`}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Subjects' },
        ]}
      >
        <Link
          to="/search"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-lightBlue"
        >
          Advanced Search
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        {/* Dataset-derived Catalog Scope Summary */}
        <section
          aria-label="Demonstration Catalog Scope by Discipline"
          className="mb-8 grid grid-cols-2 gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-4 sm:p-5"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Disciplines
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {allSubjects.length}
            </p>
            <p className="text-[11px] text-muted">Demonstration Catalog Scope</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Peer-Reviewed Journals
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {allJournals.length}
            </p>
            <p className="text-[11px] text-muted">Active Demo Venues</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Indexed Articles
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {allArticles.length}
            </p>
            <p className="text-[11px] text-muted">7 Article Types Covered</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Scholarly Books
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {allBooks.length}
            </p>
            <p className="text-[11px] text-muted">Monographs & Handbooks</p>
          </div>
        </section>

        {/* Quick Filter & Jump Links */}
        <div className="mb-8 flex flex-col gap-4 rounded-card border border-border bg-page p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div className="w-full max-w-md">
            <label
              htmlFor={searchId}
              className="block text-xs font-semibold uppercase tracking-wide text-navy"
            >
              Filter Disciplines or Research Themes
            </label>
            <div className="relative mt-1.5 flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="e.g., Quantum, Robotics, Clinical, Cryptography..."
                className="min-h-[44px] w-full rounded-editorial border border-border bg-page pl-9 pr-10 text-base text-ink placeholder:text-muted"
              />
              {filterText && (
                <button
                  type="button"
                  onClick={() => setFilterText('')}
                  aria-label="Clear subject filter"
                  className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-editorial text-muted hover:bg-surface hover:text-navy"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" aria-label="Quick subject jump links">
            {allSubjects.slice(0, 6).map((subject) => (
              <Link
                key={subject.slug}
                to={`/subjects/${subject.slug}`}
                className="inline-flex min-h-[36px] items-center rounded-editorial border border-border bg-surface px-2.5 py-1 text-xs font-medium text-navy transition-colors hover:border-primary hover:bg-lightBlue hover:text-primary"
              >
                {subject.name}
              </Link>
            ))}
          </div>
        </div>

        <SectionHeading
          eyebrow="Discipline Portals"
          title={`All Subject Areas (${filteredSubjects.length})`}
          description="Select any discipline to explore its aims, key research themes, affiliated journals, recent articles, books, and open Calls for Papers."
          className="mb-6"
        />

        {filteredSubjects.length === 0 ? (
          <EmptyState
            title="No matching disciplines found"
            description={`No subject portals matched "${filterText}". Clear the filter to view all disciplines.`}
            actionLabel={`Show All ${allSubjects.length} Subjects`}
            onAction={() => setFilterText('')}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => (
              <SubjectCard
                key={subject.slug}
                subject={subject}
                variant="detailed"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SubjectsDirectoryPage;
