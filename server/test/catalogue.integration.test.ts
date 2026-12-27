import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  apiSuccessEnvelopeSchema,
  CATALOGUE_RESOURCE_NAMES,
  CATALOGUE_RESOURCES,
  catalogueStatsSchema,
  searchResultItemSchema,
  searchSuggestionSchema,
  type CatalogueResource,
  type SearchResultItem,
} from '@xilvoraink/contracts';
import { z } from 'zod';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runMigrateCli } from '../src/cli/migrate';
import { runSeedCli } from '../src/cli/seed';
import { startServer, type RunningServer } from '../src/index';
import { createLogger } from '../src/log';
import { DEMO_CATALOGUE } from '../src/seed/catalogueSeedData';
import { startTestDatabase, type TestDatabase } from './support/testDatabase';

const ORIGIN = 'https://xilvoraink.example';
const logger = createLogger({ stdout: { write: () => {} }, stderr: { write: () => {} } });

const slugOf = (record: object): string => {
  const { slug, key, id } = record as { slug?: string; key?: string; id?: string };
  return slug ?? key ?? id ?? '';
};

describe('catalogue API on PostgreSQL 18', () => {
  let database: TestDatabase;
  let server: RunningServer;
  let webDistDir: string;
  let envSource: Record<string, string>;

  const request = (route: string): Promise<Response> =>
    fetch(`http://127.0.0.1:${String(server.port)}${route}`);

  const search = async (query: string): Promise<{ items: SearchResultItem[]; total: number }> => {
    const response = await request(`/api/v1/search?${query}`);
    expect(response.status, query).toBe(200);
    const body = apiSuccessEnvelopeSchema(z.array(searchResultItemSchema)).parse(
      await response.json(),
    );
    return { items: body.data, total: body.meta?.total ?? -1 };
  };

  beforeAll(async () => {
    database = await startTestDatabase();
    webDistDir = mkdtempSync(path.join(tmpdir(), 'xilvoraink-web-'));
    writeFileSync(
      path.join(webDistDir, 'index.html'),
      '<!doctype html><html><head><title>Xilvora Ink</title></head><body></body></html>',
    );
    envSource = {
      NODE_ENV: 'test',
      HOST: '127.0.0.1',
      DATABASE_URL: database.url,
      SESSION_SECRET: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f099887766',
      PUBLIC_ORIGIN: ORIGIN,
      WEB_DIST_DIR: webDistDir,
      UPLOADS_DIR: path.join(webDistDir, 'uploads'),
    };
    expect(await runMigrateCli({ envSource, logger })).toBe(0);
    expect(await runSeedCli({ envSource, logger })).toBe(0);
    server = await startServer({ envSource, logger, portOverride: 0 });
  });

  afterAll(async () => {
    await server?.close();
    await database?.stop();
    rmSync(webDistDir, { recursive: true, force: true });
  });

  it.each(CATALOGUE_RESOURCE_NAMES)(
    'returns every seeded %s record, in order, with no lost fields',
    async (resource: CatalogueResource) => {
      const response = await request(`/api/v1/${resource}?limit=200`);
      expect(response.status).toBe(200);
      const body = apiSuccessEnvelopeSchema(
        z.array(CATALOGUE_RESOURCES[resource] as z.ZodType<object>),
      ).parse(await response.json());

      const seeded = DEMO_CATALOGUE[resource] as readonly object[];
      expect(body.meta?.total).toBe(seeded.length);
      if (resource === 'subjects') {
        // Subject counts are live, not the numbers written in the seed file.
        const withoutCounts = (record: object) => ({ ...record, demoCounts: undefined });
        expect(body.data.map(withoutCounts)).toEqual(seeded.map(withoutCounts));
      } else {
        // Whether something is still open depends on today's date; the deadline tests cover that.
        const computed: Partial<Record<CatalogueResource, object>> = {
          'calls-for-papers': { urgency: undefined },
          'special-issues': { status: undefined },
          events: { registrationOpen: undefined, hasEnded: undefined, endsAt: undefined },
        };
        const stored = (record: object) => ({ ...record, ...computed[resource] });
        expect(body.data.map(stored)).toEqual(seeded.map(stored));
      }

      const single = await request(`/api/v1/${resource}/${slugOf(seeded[0]!)}`);
      expect(single.status).toBe(200);
      expect(((await single.json()) as { data: object }).data).toEqual(body.data[0]);
    },
  );

  it('counts subjects the way subject pages list them, related subjects included', async () => {
    const response = await request('/api/v1/subjects/medicine');
    const { data } = (await response.json()) as {
      data: { relatedSlugs: string[]; demoCounts: { journals: number } };
    };
    const expected = DEMO_CATALOGUE.journals.filter((journal) =>
      journal.subjectSlugs.some((slug) => data.relatedSlugs.includes(slug)),
    ).length;
    expect(expected).toBeGreaterThan(0);
    expect(data.demoCounts.journals).toBe(expected);
  });

  it('paginates lists and rejects invalid paging', async () => {
    const second = await request('/api/v1/articles?page=2&limit=5');
    const body = (await second.json()) as { data: { slug: string }[]; meta: object };
    expect(body.data.map((a) => a.slug)).toEqual(
      DEMO_CATALOGUE.articles.slice(5, 10).map((a) => a.slug),
    );
    expect(body.meta).toEqual({ page: 2, limit: 5, total: DEMO_CATALOGUE.articles.length });
    for (const query of ['page=0', 'limit=201', 'limit=abc']) {
      expect((await request(`/api/v1/articles?${query}`)).status, query).toBe(400);
    }
  });

  it('answers 404 for unknown records', async () => {
    const response = await request('/api/v1/articles/no-such-article');
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
    // PostgreSQL cannot store a null character, so no record can have one in its address.
    expect((await request('/api/v1/articles/%00')).status).toBe(404);
  });

  describe('deadlines', () => {
    const read = async (route: string): Promise<Record<string, unknown>> =>
      ((await (await request(`/api/v1/${route}`)).json()) as { data: Record<string, unknown> }).data;

    it('end at 23:59 Anywhere on Earth, whatever the database timezone', async () => {
      for (const zone of ['UTC', 'Asia/Kolkata', 'Pacific/Honolulu']) {
        const [row] = await database.sql.begin(async (tx) => {
          await tx`SELECT set_config('TimeZone', ${zone}, true)`;
          return tx<{ at: Date }[]>`SELECT deadline_closes_at('2026-08-15') AS at`;
        });
        expect(row?.at.toISOString(), zone).toBe('2026-08-16T12:00:00.000Z');
      }
    });

    it('close calls and special issues by themselves', async () => {
      const call = DEMO_CATALOGUE['calls-for-papers'].find((c) => c.urgency !== 'Upcoming')!.slug;
      const issue = DEMO_CATALOGUE['special-issues'].find((i) => i.status === 'Active')!.slug;
      const { sql } = database;
      // Days are counted from the current Anywhere-on-Earth date.
      const cases: [number, string, string][] = [
        [-1, 'Closed', 'Closed'],
        [0, 'Closing Soon', 'Active'],
        [28, 'Closing Soon', 'Active'],
        [31, 'Open', 'Active'],
      ];
      for (const [days, urgency, status] of cases) {
        const deadline = sql`(now() AT TIME ZONE 'UTC' - interval '12 hours')::date + ${days}::int`;
        await sql`UPDATE calls_for_papers SET deadline = ${deadline} WHERE slug = ${call}`;
        await sql`UPDATE special_issues SET submission_deadline = ${deadline} WHERE slug = ${issue}`;
        expect((await read(`calls-for-papers/${call}`)).urgency, String(days)).toBe(urgency);
        expect((await read(`special-issues/${issue}`)).status, String(days)).toBe(status);
      }
      expect(await runSeedCli({ envSource, logger })).toBe(0);
    });

    it('end events, and stop registration when they start', async () => {
      const { slug } = DEMO_CATALOGUE.events[0]!;
      const { sql } = database;
      const cases: [number, number, boolean, boolean][] = [
        [1, 2, true, false],
        [-1, 1, false, false],
        [-2, -1, false, true],
      ];
      for (const [start, end, registrationOpen, hasEnded] of cases) {
        await sql`UPDATE events SET starts_at = now() + make_interval(hours => ${start}),
          ends_at = now() + make_interval(hours => ${end}) WHERE slug = ${slug}`;
        expect(await read(`events/${slug}`)).toMatchObject({ registrationOpen, hasEnded });
      }
      expect(await runSeedCli({ envSource, logger })).toBe(0);
    });
  });

  it('reports live counts, and hides records that are not published', async () => {
    const readStats = async () =>
      catalogueStatsSchema.parse(
        ((await (await request('/api/v1/stats')).json()) as { data: unknown }).data,
      );
    const slug = DEMO_CATALOGUE.articles[0]!.slug;
    const before = await readStats();
    expect(before.articles).toBe(DEMO_CATALOGUE.articles.length);
    expect(before.chapters).toBe(DEMO_CATALOGUE.chapters.length);

    await database.sql`UPDATE articles SET status = 'draft' WHERE slug = ${slug}`;
    try {
      expect((await readStats()).articles).toBe(before.articles - 1);
      expect((await request(`/api/v1/articles/${slug}`)).status).toBe(404);
    } finally {
      await database.sql`UPDATE articles SET status = 'published' WHERE slug = ${slug}`;
    }
  });

  it('can be seeded again without duplicates, and never overwrites records staff took over', async () => {
    const journal = DEMO_CATALOGUE.journals[0]!;
    await database.sql`
      UPDATE journals SET title = 'Edited by staff', is_demo = false WHERE slug = ${journal.slug}
    `;
    try {
      expect(await runSeedCli({ envSource, logger })).toBe(0);
      const [row] = await database.sql<{ title: string; journals: number; authors: number }[]>`
        SELECT title,
          (SELECT count(*)::int FROM journals) AS journals,
          (SELECT count(*)::int FROM article_authors) AS authors
        FROM journals WHERE slug = ${journal.slug}
      `;
      expect(row).toEqual({
        title: 'Edited by staff',
        journals: DEMO_CATALOGUE.journals.length,
        authors: DEMO_CATALOGUE.articles.flatMap((a) => a.authors).length,
      });
    } finally {
      await database.sql`UPDATE journals SET is_demo = true WHERE slug = ${journal.slug}`;
      expect(await runSeedCli({ envSource, logger })).toBe(0);
    }
  });

  describe('search', () => {
    const everyRecord = CATALOGUE_RESOURCE_NAMES.filter((name) =>
      ['subjects', 'people', 'journals', 'articles', 'books', 'chapters', 'proceedings'].includes(
        name,
      ),
    ).reduce((sum, name) => sum + DEMO_CATALOGUE[name].length, 0);

    it('returns the whole catalogue when there is no query', async () => {
      expect((await search('limit=200')).total).toBe(everyRecord);
    });

    it('ranks an exact title first and finds records by DOI', async () => {
      const article = DEMO_CATALOGUE.articles[3]!;
      const byTitle = await search(`q=${encodeURIComponent(article.title)}`);
      expect(byTitle.items[0]).toMatchObject({ entityType: 'article', slug: article.slug });
      const byDoi = await search(`identifier=${encodeURIComponent(article.sampleDoi)}`);
      expect(byDoi.items.map((item) => item.slug)).toContain(article.slug);
    });

    it('matches partial words, OR alternatives and word variants', async () => {
      expect((await search('q=quant')).total).toBeGreaterThan(0);
      const [climate, quantum, either] = await Promise.all([
        search('q=climate&limit=200'),
        search('q=quantum&limit=200'),
        search('q=climate%20or%20quantum&limit=200'),
      ]);
      const union = new Set(
        [...climate.items, ...quantum.items].map((item) => `${item.entityType}/${item.slug}`),
      );
      expect(either.total).toBeGreaterThanOrEqual(union.size);
      // No record contains "governing"; stemming still finds "governance" and "governed".
      expect((await search('q=governing')).total).toBeGreaterThan(0);
    });

    it('treats wildcard and quote characters as plain text', async () => {
      expect((await search('q=zz%25zz')).total).toBe(0);
      expect((await search("q=x'%3B%20DROP%20TABLE%20articles%3B--")).total).toBe(0);
      expect((await search('q=_')).total).toBeLessThan(everyRecord);
    });

    it('applies every filter', async () => {
      const cases: [string, (item: SearchResultItem) => boolean][] = [
        ['scope=books', (i) => i.entityType === 'book'],
        ['subject=robotics', (i) => i.subjectSlugs.includes('robotics')],
        ['access=Open+Access&access=Subscription', (i) => i.accessModel !== 'Hybrid OA'],
        ['articleType=Review+Article', (i) => i.badgeLabel === 'Review Article'],
        ['bookType=Monograph', (i) => i.badgeLabel === 'Monograph'],
        ['publicationType=Review+Journal', (i) => i.badgeLabel === 'Review Journal'],
        ['frequency=Quarterly', (i) => i.entityType === 'journal'],
        ['yearFrom=2025&yearTo=2025', (i) => i.year === 2025],
        ['letter=a', (i) => i.title.startsWith('A')],
        [`journal=${DEMO_CATALOGUE.journals[0]!.slug}`, (i) => i.entityType !== 'book'],
        [`location=${encodeURIComponent(DEMO_CATALOGUE.proceedings[0]!.location)}`, () => true],
        [`author=${encodeURIComponent(DEMO_CATALOGUE.people[0]!.name)}`, () => true],
      ];
      for (const [query, matches] of cases) {
        const { items, total } = await search(`${query}&limit=200`);
        expect(total, query).toBeGreaterThan(0);
        expect(total, query).toBeLessThan(everyRecord);
        expect(items.every(matches), query).toBe(true);
      }
    });

    it('filters books by the price slider', async () => {
      const cheapest = (slug: string) =>
        Math.min(
          ...DEMO_CATALOGUE.books
            .find((book) => book.slug === slug)!
            .formats.map((format) => format.samplePriceUsd),
        );
      const { items } = await search('maxPriceUsd=40&limit=200');
      expect(items.length).toBe(
        DEMO_CATALOGUE.books.filter((book) => cheapest(book.slug) <= 40).length,
      );
      expect(items.every((item) => cheapest(item.slug) <= 40)).toBe(true);
    });

    it('sorts every way', async () => {
      const newest = (await search('scope=articles&sort=newest&limit=200')).items;
      expect(newest.map((i) => i.year)).toEqual(
        newest.map((i) => i.year).sort((a, b) => (b ?? 0) - (a ?? 0)),
      );
      const oldest = (await search('scope=articles&sort=oldest&limit=200')).items;
      expect(oldest[0]?.year).toBe(newest.at(-1)?.year);
      const cited = (await search('scope=articles&sort=most-cited&limit=200')).items;
      expect(cited.map((i) => i.citationsCount)).toEqual(
        cited.map((i) => i.citationsCount).sort((a, b) => (b ?? 0) - (a ?? 0)),
      );
      const ascending = (await search('sort=title-asc&limit=200')).items.map((i) => i.title);
      const descending = (await search('sort=title-desc&limit=200')).items.map((i) => i.title);
      expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b, 'en')));
      expect(descending[0]).toBe(ascending.at(-1));
    });

    it('rejects unknown filter values', async () => {
      for (const query of [
        'scope=nope',
        'subject=nope',
        'sort=nope',
        'yearFrom=abc',
        'letter=ab',
        'q=%00',
        'author=%00',
      ]) {
        expect((await request(`/api/v1/search?${query}`)).status, query).toBe(400);
      }
    });

    it('suggests matches and requires a query', async () => {
      const response = await request('/api/v1/search/suggestions?q=quant&limit=5');
      const { data } = apiSuccessEnvelopeSchema(z.array(searchSuggestionSchema)).parse(
        await response.json(),
      );
      expect(data.length).toBeGreaterThan(0);
      expect(data.length).toBeLessThanOrEqual(5);
      expect((await request('/api/v1/search/suggestions?q=%20')).status).toBe(400);
    });
  });

  describe('page metadata', () => {
    const page = async (route: string) => {
      const response = await request(route);
      return { status: response.status, html: await response.text() };
    };

    it('puts Google Scholar tags in the article page source', async () => {
      const article = DEMO_CATALOGUE.articles[0]!;
      const { status, html } = await page(`/articles/${article.slug}`);
      expect(status).toBe(200);
      expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/articles/${article.slug}" />`);
      expect(html).toContain('<meta name="citation_title" content="');
      expect(html.match(/name="citation_author"/g)).toHaveLength(article.authors.length);
      expect(html).toContain(
        `<meta name="citation_publication_date" content="${article.publishedDate.replaceAll('-', '/')}" />`,
      );
      expect(html).toContain(`<meta name="citation_doi" content="${article.sampleDoi}" />`);
    });

    it('covers every kind of record page', async () => {
      const first = <R extends CatalogueResource>(resource: R) =>
        slugOf(DEMO_CATALOGUE[resource][0] as object);
      const routes = [
        `/journals/${first('journals')}`,
        `/journals/${first('journals')}/issues`,
        `/journals/${first('journals')}/editorial-board`,
        `/articles/${first('articles')}/pdf`,
        `/books/${first('books')}`,
        `/chapters/${first('chapters')}`,
        `/books/${DEMO_CATALOGUE.chapters[0]!.bookSlug}/chapters/${first('chapters')}`,
        `/proceedings/${first('proceedings')}`,
        `/special-issues/${first('special-issues')}`,
        `/subjects/${first('subjects')}`,
        `/authors/${first('people')}`,
        `/news/${first('news')}`,
      ];
      for (const route of routes) {
        const { status, html } = await page(route);
        expect(status, route).toBe(200);
        expect(html, route).not.toContain('<title>Xilvora Ink</title>');
        expect(html, route).toContain('| Xilvora Ink</title>');
      }
    });

    it('returns a real 404 for missing records but not for ordinary pages', async () => {
      expect((await page('/articles/no-such-article')).status).toBe(404);
      expect((await page('/articles/%E0%A4%A')).status).toBe(404);
      expect((await page('/articles/%00')).status).toBe(404);
      expect((await page('/authors/guidelines')).status).toBe(200);
      expect((await page('/about')).status).toBe(200);
    });

    it('keeps demo records out of search engines until they are real', async () => {
      const slug = DEMO_CATALOGUE.articles[1]!.slug;
      const url = `${ORIGIN}/articles/${slug}`;
      expect((await page(`/articles/${slug}`)).html).toContain('name="robots" content="noindex"');
      expect((await page('/sitemap.xml')).html).not.toContain(url);

      await database.sql`UPDATE articles SET is_demo = false WHERE slug = ${slug}`;
      try {
        expect((await page(`/articles/${slug}`)).html).not.toContain('noindex');
        const sitemap = await page('/sitemap.xml');
        expect(sitemap.html).toContain(`<loc>${url}</loc><lastmod>`);
      } finally {
        await database.sql`UPDATE articles SET is_demo = true WHERE slug = ${slug}`;
      }
    });

    it('serves robots.txt with the sitemap address', async () => {
      const { status, html } = await page('/robots.txt');
      expect(status).toBe(200);
      expect(html).toContain('Disallow: /admin/');
      expect(html).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    });
  });
});
