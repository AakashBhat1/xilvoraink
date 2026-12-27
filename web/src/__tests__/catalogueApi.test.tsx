import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet } from '../api/client';
import { DEMO_CATALOGUE } from '../test/catalogueFixtures';
import { mockCatalogueApi } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';

const FIND_OPTIONS = { timeout: 10000 };

describe('apiGet', () => {
  it('unwraps data and paging from the envelope', async () => {
    const { data, meta } = await apiGet<{ slug: string }[]>('/journals');
    expect(data).toHaveLength(DEMO_CATALOGUE.journals.length);
    expect(meta?.total).toBe(DEMO_CATALOGUE.journals.length);
  });

  it('turns API errors and non-JSON answers into ApiError', async () => {
    await expect(apiGet('/articles/missing')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('<html>', { status: 502 })));
    await expect(apiGet('/journals')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('catalogue pages', () => {
  const first = <T,>(items: readonly T[]): T => items[0]!;
  const detailRoutes: [string, string][] = [
    [`/articles/${first(DEMO_CATALOGUE.articles).slug}`, first(DEMO_CATALOGUE.articles).title],
    [`/journals/${first(DEMO_CATALOGUE.journals).slug}`, first(DEMO_CATALOGUE.journals).title],
    [`/books/${first(DEMO_CATALOGUE.books).slug}`, first(DEMO_CATALOGUE.books).title],
    [`/chapters/${first(DEMO_CATALOGUE.chapters).slug}`, first(DEMO_CATALOGUE.chapters).title],
    [
      `/proceedings/${first(DEMO_CATALOGUE.proceedings).slug}`,
      first(DEMO_CATALOGUE.proceedings).title,
    ],
    [
      `/special-issues/${first(DEMO_CATALOGUE['special-issues']).slug}`,
      first(DEMO_CATALOGUE['special-issues']).title,
    ],
    [`/subjects/${first(DEMO_CATALOGUE.subjects).slug}`, first(DEMO_CATALOGUE.subjects).name],
    [`/authors/${first(DEMO_CATALOGUE.people).slug}`, first(DEMO_CATALOGUE.people).name],
    [`/news/${first(DEMO_CATALOGUE.news).slug}`, first(DEMO_CATALOGUE.news).title],
  ];

  it.each(detailRoutes)('shows the record at %s', async (route, title) => {
    const { mainScope } = renderRoute(route);
    const heading = await mainScope.findByRole('heading', { level: 1 }, FIND_OPTIONS);
    expect(heading).toHaveTextContent(title);
  });

  it('shows the not-found state for an unknown record', async () => {
    const { mainScope } = renderRoute('/articles/no-such-article');
    expect(await mainScope.findByRole('heading', { level: 1 }, FIND_OPTIONS)).toHaveTextContent(
      /not found/i,
    );
  });

  it('shows the real number of books and chapters on the homepage', async () => {
    const { mainScope } = renderRoute('/');
    const label = await mainScope.findByText(/Sample Chapters & Books/i, {}, FIND_OPTIONS);
    const expected = DEMO_CATALOGUE.books.length + DEMO_CATALOGUE.chapters.length;
    expect(within(label.parentElement!).getByText(String(expected))).toBeInTheDocument();
  });

  it.each([
    ['/subjects', 'Canonical Disciplines'],
    ['/editorial-board', 'Disciplines'],
    ['/search', 'Subject Areas'],
    ['/no-such-page', 'Subjects'],
    ['/about', 'Subjects'],
  ])('shows the real number of subjects at %s', async (route, label) => {
    const { mainScope } = renderRoute(route);
    const count = String(DEMO_CATALOGUE.subjects.length);
    const matches = await mainScope.findAllByText(
      new RegExp(`\\b${count} ${label}`),
      {},
      FIND_OPTIONS,
    );
    expect(matches.length).toBeGreaterThan(0);
  });

  it('asks the server to search and shows its results', async () => {
    const fetchMock = mockCatalogueApi();
    const article = first(DEMO_CATALOGUE.articles);
    const word = article.title.split(' ')[0]!;
    const { mainScope } = renderRoute(`/search?q=${word}&access=Open%20Access&sort=newest`);
    expect(
      await mainScope.findByRole('link', { name: article.title }, FIND_OPTIONS),
    ).toBeInTheDocument();
    const call = fetchMock.mock.calls
      .map(([url]) => String(url))
      .find((u) => u.includes('/search?'));
    expect(call).toContain(`q=${word}`);
    expect(call).toContain('access=Open+Access');
    expect(call).toContain('sort=newest');
  });

  it('offers a retry when the catalogue is down, and recovers', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    const { mainScope } = renderRoute('/journals');
    await mainScope.findByRole('heading', { name: /could not be loaded/i }, FIND_OPTIONS);
    // The site header keeps working while the page content is unavailable.
    expect(screen.getAllByRole('link', { name: /home/i }).length).toBeGreaterThan(0);

    mockCatalogueApi();
    fireEvent.click(mainScope.getByRole('button', { name: /try again|retry/i }));
    expect(
      await mainScope.findByRole('heading', { level: 1, name: /Journals/i }, FIND_OPTIONS),
    ).toBeInTheDocument();
  });
});
