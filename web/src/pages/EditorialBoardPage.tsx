import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Search, X } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type { SubjectSlug } from '../types/publishing';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { EditorialProfileCard } from '../components/scholarly/EditorialProfileCard';
import { EmptyState } from '../components/common/EmptyState';

const BOARD_ROLES = [
  'All',
  'Editor-in-Chief',
  'Associate Editor',
  'Advisory Board',
  'Guest Editor',
] as const;

export function EditorialBoardPage() {
  const [allPeople, allSubjects] = useCatalogues('people', 'subjects');
  usePageSeo({
    title: 'Editorial Board Directory (Demonstration Profiles)',
    description:
      'Searchable and discipline-filterable directory of Xilvora Ink Editors-in-Chief, Associate Editors, Advisory Board members, and Guest Editors (demonstration profiles).',
    canonicalPath: '/editorial-board',
    ogType: 'website',
  });

  const baseId = useId();
  const [query, setQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<'all' | SubjectSlug>(
    'all',
  );
  const [selectedRole, setSelectedRole] =
    useState<(typeof BOARD_ROLES)[number]>('All');

  const filteredProfiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPeople.filter((profile) => {
      const roleMatch =
        selectedRole === 'All' || profile.boardRole === selectedRole;
      const subjectMatch =
        selectedSubject === 'all' ||
        profile.subjectSlugs.includes(selectedSubject);
      const queryMatch =
        !q ||
        profile.name.toLowerCase().includes(q) ||
        profile.affiliation.toLowerCase().includes(q) ||
        profile.country.toLowerCase().includes(q) ||
        profile.researchInterests.some((item) =>
          item.toLowerCase().includes(q),
        );
      return roleMatch && subjectMatch && queryMatch;
    });
  }, [query, allPeople, selectedRole, selectedSubject]);

  const resetFilters = () => {
    setQuery('');
    setSelectedSubject('all');
    setSelectedRole('All');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Editorial Governance"
        badge="Demonstration Profiles Only"
        title="Editorial Board Directory"
        subtitle="Meet the Editors-in-Chief, Associate Editors, Advisory Board members, and Guest Editors stewarding peer review across our demonstration journals."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Editorial Board' },
        ]}
      >
        <Link
          to="/editors"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Editors & Societies Portal
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-start gap-2.5 rounded-card border border-primary/25 bg-lightBlue p-4 text-xs text-navy sm:text-sm">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>
            <strong>Demonstration Profile Notice:</strong> All editor names, institutional affiliations (labeled <em>Demonstration Affiliation</em>), and Sample ORCIDs on this page are fictional prototype fixtures.
          </p>
        </div>

        {/* Search & Filters */}
        <section
          aria-label="Filter Editorial Board"
          className="grid gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-3 sm:p-5"
        >
          <div>
            <label
              htmlFor={`${baseId}-search`}
              className="block text-xs font-semibold uppercase tracking-wide text-navy"
            >
              Search Name, Country, or Specialty
            </label>
            <div className="relative mt-1.5 flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id={`${baseId}-search`}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., Linwood, Photonics, Singapore..."
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white pl-9 pr-9 text-base text-ink"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear editorial search"
                  className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-editorial text-muted hover:bg-surface hover:text-navy"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-subject`}
              className="block text-xs font-semibold uppercase tracking-wide text-navy"
            >
              Discipline
            </label>
            <select
              id={`${baseId}-subject`}
              value={selectedSubject}
              onChange={(e) =>
                setSelectedSubject(e.target.value as 'all' | SubjectSlug)
              }
              className="mt-1.5 min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink"
            >
              <option value="all">{`All ${allSubjects.length} Disciplines`}</option>
              {allSubjects.map((subject) => (
                <option key={subject.slug} value={subject.slug}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-role`}
              className="block text-xs font-semibold uppercase tracking-wide text-navy"
            >
              Board Role
            </label>
            <select
              id={`${baseId}-role`}
              value={selectedRole}
              onChange={(e) =>
                setSelectedRole(
                  e.target.value as (typeof BOARD_ROLES)[number],
                )
              }
              className="mt-1.5 min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink"
            >
              {BOARD_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role === 'All' ? 'All Board Roles' : role}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <p>
            Showing <strong className="text-navy">{filteredProfiles.length}</strong>{' '}
            of {allPeople.length} demonstration editorial board members
          </p>
          {(query || selectedSubject !== 'all' || selectedRole !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[36px] items-center font-semibold text-primary hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredProfiles.length === 0 ? (
          <EmptyState
            title="No matching editorial board profiles"
            description="Adjust your search query, discipline, or board role filter."
            actionLabel="Show All Editors"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProfiles.map((profile) => (
              <EditorialProfileCard key={profile.slug} profile={profile} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EditorialBoardPage;
