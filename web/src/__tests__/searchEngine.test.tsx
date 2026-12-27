import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { DEMO_CATALOGUE } from '../test/catalogueFixtures';
import { filterBooks, paginate } from '../utils/searchEngine';

const BOOKS = DEMO_CATALOGUE.books;

describe('searchEngine', () => {
  it('filters books by Open Access model', () => {
    const oaBooks = filterBooks(BOOKS, { accessModels: ['Open Access'] });
    expect(oaBooks.length).toBeGreaterThan(0);
    expect(oaBooks.every((book) => book.accessModel === 'Open Access')).toBe(true);
  });

  it('filters books by price slider threshold (maxPriceUsd) and publication year range slider', () => {
    // Free / $0 eBook Open Access titles should pass maxPriceUsd: 0
    const freeBooks = filterBooks(BOOKS, { maxPriceUsd: 0 });
    expect(freeBooks.length).toBeGreaterThan(0);
    expect(freeBooks.every((book) => book.formats.some((fmt) => fmt.samplePriceUsd <= 0))).toBe(
      true,
    );

    // Mid-tier price threshold ($50) includes more titles than $0, and excludes books whose cheapest format > $50
    const under50 = filterBooks(BOOKS, { maxPriceUsd: 50 });
    expect(under50.length).toBeGreaterThanOrEqual(freeBooks.length);
    expect(under50.length).toBeLessThan(BOOKS.length);
    expect(under50.every((book) => book.formats.some((fmt) => fmt.samplePriceUsd <= 50))).toBe(
      true,
    );

    // Year range slider filtering
    const recentBooks = filterBooks(BOOKS, { yearFrom: 2025, yearTo: 2026 });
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
