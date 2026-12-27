import type { CatalogueResource, SearchResultItem } from '@xilvoraink/contracts';
import { vi } from 'vitest';
import { DEMO_CATALOGUE } from './catalogueFixtures';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const notFound = () =>
  json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found.' } }, 404);

function searchArticles(query: string): SearchResultItem[] {
  return DEMO_CATALOGUE.articles
    .filter((article) => article.title.toLowerCase().includes(query.toLowerCase()))
    .map((article) => ({
      entityType: 'article',
      id: article.id,
      slug: article.slug,
      url: `/articles/${article.slug}`,
      title: article.title,
      subtitle: article.journalTitle,
      snippet: article.abstract,
      badgeLabel: article.articleType,
      subjectSlugs: article.subjectSlugs,
      relevanceScore: 1,
    }));
}

function respond(url: URL): Response {
  const [resource = '', slug] = url.pathname.replace(/^\/api\/v1\//, '').split('/');
  if (resource === 'stats') {
    return json({
      success: true,
      data: {
        subjects: DEMO_CATALOGUE.subjects.length,
        journals: DEMO_CATALOGUE.journals.length,
        articles: DEMO_CATALOGUE.articles.length,
        books: DEMO_CATALOGUE.books.length,
        chapters: DEMO_CATALOGUE.chapters.length,
        proceedings: DEMO_CATALOGUE.proceedings.length,
        specialIssues: DEMO_CATALOGUE['special-issues'].length,
        people: DEMO_CATALOGUE.people.length,
      },
    });
  }
  if (resource === 'search') {
    const matches = searchArticles(url.searchParams.get('q') ?? '');
    if (slug === 'suggestions') {
      return json({
        success: true,
        data: matches.map(({ title, url: to }) => ({ label: title, category: 'Article', to })),
      });
    }
    return json({
      success: true,
      data: matches.slice(0, 10),
      meta: { page: 1, limit: 10, total: matches.length },
    });
  }
  if (!(resource in DEMO_CATALOGUE)) {
    return notFound();
  }
  const records = DEMO_CATALOGUE[resource as CatalogueResource] as readonly { slug?: string }[];
  if (slug) {
    const record = records.find((item) => item.slug === decodeURIComponent(slug));
    return record ? json({ success: true, data: record }) : notFound();
  }
  return json({
    success: true,
    data: records,
    meta: { page: 1, limit: 200, total: records.length },
  });
}

/** Serves the demo catalogue through `fetch`, in the same envelope as the real API. */
export function mockCatalogueApi() {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    Promise.resolve(respond(new URL(String(input), 'http://localhost'))),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
