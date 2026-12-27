import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import type { AccessModel, BookType, SubjectSlug } from '../types/publishing';
import type { SortOption } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { filterBooks, paginate } from '../utils/searchEngine';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { Pagination } from '../components/common/Pagination';
import { BookCard } from '../components/scholarly/BookCard';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { SortDropdown } from '../components/search/SortDropdown';

export function BooksCatalogPage() {
  const [allBooks, allSeries, allSubjects] = useCatalogues('books', 'series', 'subjects');
  usePageSeo({
    title: 'Books & Monographs Catalog | Xilvora Ink',
    description:
      'Browse peer-reviewed monographs, edited volumes, handbooks, textbooks, and reference works in the Xilvora Ink demonstration catalog.',
    canonicalPath: '/books',
  });

  const [query, setQuery] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectSlug[]>([]);
  const [selectedBookTypes, setSelectedBookTypes] = useState<BookType[]>([]);
  const [selectedAccess, setSelectedAccess] = useState<AccessModel[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string[]>([]);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([]);
  const [yearFrom, setYearFrom] = useState<number>(2020);
  const [yearTo, setYearTo] = useState<number>(2026);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sort, setSort] = useState<SortOption>('relevance');
  const [page, setPage] = useState(1);

  const filteredBooks = useMemo(() => {
    const base = filterBooks(
      allBooks,
      {
        query,
        subjects: selectedSubjects,
        bookTypes: selectedBookTypes,
        accessModels: selectedAccess,
        yearFrom,
        yearTo,
      },
      sort,
    );

    return base.filter((b) => {
      if (
        selectedFormat.length > 0 &&
        !b.formats.some((f) => selectedFormat.includes(f.format))
      ) {
        return false;
      }
      if (
        selectedSeries.length > 0 &&
        (!b.seriesSlug || !selectedSeries.includes(b.seriesSlug))
      ) {
        return false;
      }
      return true;
    });
  }, [allBooks, query, selectedSubjects, selectedBookTypes, selectedAccess, yearFrom, yearTo, sort, selectedFormat, selectedSeries]);

  const paged = useMemo(() => paginate(filteredBooks, page, 6), [filteredBooks, page]);

  const filterGroups = useMemo(
    () => [
      {
        id: 'subjects',
        label: 'Subject',
        defaultOpen: true,
        options: allSubjects.slice(0, 10).map((s) => ({
          value: s.slug,
          label: s.name,
          count: allBooks.filter((b) => b.subjectSlugs.includes(s.slug)).length,
        })),
      },
      {
        id: 'bookTypes',
        label: 'Content type',
        defaultOpen: true,
        options: (
          [
            'Monograph',
            'Edited Volume',
            'Textbook',
            'Reference Work',
            'Handbook',
          ] as BookType[]
        ).map((bt) => ({
          value: bt,
          label: bt,
          count: allBooks.filter((b) => b.bookType === bt).length,
        })),
      },
      {
        id: 'access',
        label: 'Access',
        defaultOpen: true,
        options: (['Open Access', 'Hybrid OA', 'Subscription'] as AccessModel[]).map(
          (model) => ({
            value: model,
            label: model,
            count: allBooks.filter((b) => b.accessModel === model).length,
          }),
        ),
      },
      {
        id: 'format',
        label: 'Format',
        defaultOpen: false,
        options: [
          { value: 'Hardcover', label: 'Hardcover' },
          { value: 'Paperback', label: 'Paperback' },
          { value: 'eBook (PDF/ePub)', label: 'eBook (PDF / ePub)' },
        ],
      },
      {
        id: 'series',
        label: 'Series',
        defaultOpen: false,
        options: allSeries.map((ser) => ({
          value: ser.slug,
          label: ser.name,
        })),
      },
    ],
    [allBooks, allSeries, allSubjects],
  );

  const handleToggleOption = (groupId: string, value: string) => {
    setPage(1);
    const toggle = <T extends string>(list: T[], val: T) =>
      list.includes(val) ? list.filter((i) => i !== val) : [...list, val];

    if (groupId === 'subjects') {
      setSelectedSubjects((p) => toggle(p, value as SubjectSlug));
    } else if (groupId === 'bookTypes') {
      setSelectedBookTypes((p) => toggle(p, value as BookType));
    } else if (groupId === 'access') {
      setSelectedAccess((p) => toggle(p, value as AccessModel));
    } else if (groupId === 'format') {
      setSelectedFormat((p) => toggle(p, value));
    } else if (groupId === 'series') {
      setSelectedSeries((p) => toggle(p, value));
    }
  };

  const clearAll = () => {
    setQuery('');
    setSelectedSubjects([]);
    setSelectedBookTypes([]);
    setSelectedAccess([]);
    setSelectedFormat([]);
    setSelectedSeries([]);
    setYearFrom(2020);
    setYearTo(2026);
    setPage(1);
  };

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...selectedSubjects.map((s) => ({
      label: allSubjects.find((sub) => sub.slug === s)?.name ?? s,
      onRemove: () => handleToggleOption('subjects', s),
    })),
    ...selectedBookTypes.map((t) => ({
      label: t,
      onRemove: () => handleToggleOption('bookTypes', t),
    })),
    ...selectedAccess.map((a) => ({
      label: a,
      onRemove: () => handleToggleOption('access', a),
    })),
    ...selectedFormat.map((f) => ({
      label: f,
      onRemove: () => handleToggleOption('format', f),
    })),
  ];

  return (
    <PageTransition>
      {/* Search & Breadcrumb Hero Band (Stitch books_catalog_search_results) */}
      <section className="border-b border-border bg-surface py-8">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <Breadcrumbs
              className="mb-0"
              items={[{ label: 'Home', to: '/' }, { label: 'Books' }]}
            />
            <p className="text-sm text-muted">
              Showing{' '}
              <span className="font-bold text-ink">
                {paged.totalItems === 0 ? 0 : (paged.currentPage - 1) * paged.pageSize + 1}–
                {Math.min(paged.currentPage * paged.pageSize, paged.totalItems)}
              </span>{' '}
              of <span className="font-bold text-ink">{paged.totalItems}</span>{' '}
              titles (Demo Catalog)
            </p>
          </div>

          <h1 className="mb-5 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Books &amp; Monographs Catalog
          </h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
            }}
            className="flex flex-col gap-3 md:flex-row md:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search books, sample ISBN, authors, or keywords..."
                aria-label="Search books catalog"
                className="min-h-[52px] w-full rounded-full border border-border bg-page pl-12 pr-32 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                Search
              </button>
            </div>
            <Link
              to="/search?scope=books"
              className="inline-flex shrink-0 items-center gap-1.5 px-2 text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-olive"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Advanced search</span>
            </Link>
          </form>
        </div>
      </section>

      {/* Main Two-Column Catalog Layout */}
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-8 lg:flex-row">
          <div className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[280px]">
            <FilterSidebar
              groups={filterGroups}
              selected={{
                subjects: selectedSubjects,
                bookTypes: selectedBookTypes,
                access: selectedAccess,
                format: selectedFormat,
                series: selectedSeries,
              }}
              yearRange={{
                min: 2018,
                max: 2026,
                from: yearFrom,
                to: yearTo,
              }}
              onYearChange={(from, to) => {
                setYearFrom(from);
                setYearTo(to);
                setPage(1);
              }}
              onToggleOption={handleToggleOption}
              onClearAll={clearAll}
              totalCount={filteredBooks.length}
            />
          </div>

          <div className="min-w-0 flex-1">
            {/* Toolbar: Active Chips, List/Grid Toggle, Sort */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip, idx) => (
                  <span
                    key={chip.label + idx}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs ${
                      idx === 0
                        ? 'bg-lime font-bold text-ink'
                        : 'border border-border bg-surface font-medium text-ink'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Remove ${chip.label} filter`}
                      className="hover:opacity-70"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
                {activeChips.length === 0 && (
                  <span className="text-xs text-muted">
                    Showing all demonstration books &amp; monographs
                  </span>
                )}
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-border bg-surface p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-all ${
                      viewMode === 'list'
                        ? 'bg-lime font-bold text-ink'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-all ${
                      viewMode === 'grid'
                        ? 'bg-lime font-bold text-ink'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    <span>Grid</span>
                  </button>
                </div>

                <SortDropdown
                  value={sort}
                  onChange={(next) => {
                    setSort(next);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            {paged.items.length === 0 ? (
              <EmptyState
                title="No matching books in demonstration catalog"
                description="Try clearing active filters or expanding your publication year window."
                actionLabel="Clear All Filters"
                onAction={clearAll}
              />
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 gap-6 md:grid-cols-2'
                    : 'grid grid-cols-1 gap-5'
                }
              >
                {paged.items.map((book) => (
                  <BookCard key={book.id} book={book} layout={viewMode === 'grid' ? 'grid' : 'row'} />
                ))}
              </div>
            )}

            <Pagination
              className="mt-10"
              currentPage={paged.currentPage}
              totalPages={paged.totalPages}
              totalItems={paged.totalItems}
              pageSize={paged.pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default BooksCatalogPage;
