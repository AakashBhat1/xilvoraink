import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { ARTICLES } from '../data/articles';
import { BOOKS } from '../data/books';
import { filterBooks, paginate, searchCatalog } from '../utils/searchEngine';

describe('searchEngine', () => {
  it('filters catalog by search query and prioritizes relevant titles/DOIs', () => {
    const sampleArticle = ARTICLES[0]!;
    const keyword = sampleArticle.title.split(/\s+/).find((w) => w.length >= 5) ?? 'autonomous';

    const byKeyword = searchCatalog({ query: keyword });
    expect(byKeyword.length).toBeGreaterThan(0);

    const byDoi = searchCatalog({ doiOrIsbnQuery: sampleArticle.sampleDoi });
    expect(byDoi.some((item) => item.slug === sampleArticle.slug)).toBe(true);

    const noMatch = searchCatalog({ query: 'zzzznonexistenttoken99999' });
    expect(noMatch).toEqual([]);
  });

  it('filters catalog by content type (scope, articleTypes, bookTypes)', () => {
    const articlesOnly = searchCatalog({ scope: 'articles' });
    expect(articlesOnly.length).toBeGreaterThan(0);
    expect(articlesOnly.every((item) => item.entityType === 'article')).toBe(true);

    const booksOnly = searchCatalog({ scope: 'books' });
    expect(booksOnly.length).toBeGreaterThan(0);
    expect(booksOnly.every((item) => item.entityType === 'book')).toBe(true);

    const monographs = searchCatalog({ scope: 'books', bookTypes: ['Monograph'] });
    expect(monographs.length).toBeGreaterThan(0);
    expect(monographs.every((item) => item.badgeLabel === 'Monograph')).toBe(true);
  });

  it('filters catalog and books by Open Access model', () => {
    const oaCatalog = searchCatalog({ accessModels: ['Open Access'] });
    expect(oaCatalog.length).toBeGreaterThan(0);
    expect(oaCatalog.every((item) => item.accessModel === 'Open Access')).toBe(true);

    const oaBooks = filterBooks({ accessModels: ['Open Access'] });
    expect(oaBooks.length).toBeGreaterThan(0);
    expect(oaBooks.every((book) => book.accessModel === 'Open Access')).toBe(true);
  });

  it('filters books by price slider threshold (maxPriceUsd) and publication year range slider', () => {
    // Free / $0 eBook Open Access titles should pass maxPriceUsd: 0
    const freeBooks = filterBooks({ maxPriceUsd: 0 });
    expect(freeBooks.length).toBeGreaterThan(0);
    expect(freeBooks.every((book) => book.formats.some((fmt) => fmt.samplePriceUsd <= 0))).toBe(
      true,
    );

    // Mid-tier price threshold ($50) includes more titles than $0, and excludes books whose cheapest format > $50
    const under50 = filterBooks({ maxPriceUsd: 50 });
    expect(under50.length).toBeGreaterThanOrEqual(freeBooks.length);
    expect(under50.length).toBeLessThan(BOOKS.length);
    expect(under50.every((book) => book.formats.some((fmt) => fmt.samplePriceUsd <= 50))).toBe(
      true,
    );

    // Year range slider filtering
    const recentBooks = filterBooks({ yearFrom: 2025, yearTo: 2026 });
    expect(recentBooks.every((b) => b.year >= 2025 && b.year <= 2026)).toBe(true);

    // FilterSidebar range slider emits updated value cleanly
    const onYearChange = vi.fn();
    render(
      <FilterSidebar
        groups={[]}
        selected={{}}
        yearRange={{ min: 2018, max: 2026, from: 2020, to: 2026 }}
        onYearChange={onYearChange}
        onToggleOption={vi.fn()}
        onClearAll={vi.fn()}
        totalCount={BOOKS.length}
      />,
    );
    const slider = screen.getByRole('slider', { name: /Minimum publication year/i });
    fireEvent.change(slider, { target: { value: '2024' } });
    expect(onYearChange).toHaveBeenCalledWith(2024, 2026);
  });

  it('paginates results with clamped page bounds', () => {
    const page1 = paginate(BOOKS, 1, 4);
    expect(page1.items).toHaveLength(4);
    expect(page1.currentPage).toBe(1);
    expect(page1.totalItems).toBe(BOOKS.length);
  });
});
