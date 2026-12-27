import type { CatalogueRecord, CatalogueResource, CatalogueStats } from '@xilvoraink/contracts';
import type { Sql } from '../db/client';

const RESOURCE_VIEWS: Record<CatalogueResource, string> = {
  subjects: 'catalogue_subjects',
  people: 'catalogue_people',
  journals: 'catalogue_journals',
  articles: 'catalogue_articles',
  books: 'catalogue_books',
  chapters: 'catalogue_chapters',
  series: 'catalogue_series',
  proceedings: 'catalogue_proceedings',
  'special-issues': 'catalogue_special_issues',
  'calls-for-papers': 'catalogue_calls_for_papers',
  collections: 'catalogue_collections',
  news: 'catalogue_news',
  events: 'catalogue_events',
  policies: 'catalogue_policies',
  faqs: 'catalogue_faqs',
};

export interface CatalogueEntry<R extends CatalogueResource> {
  record: CatalogueRecord<R>;
  isDemo: boolean;
}

export interface SitemapEntry {
  slug: string;
  updatedAt: Date;
}

export interface CatalogueRepository {
  list<R extends CatalogueResource>(
    resource: R,
    page: { limit: number; offset: number },
  ): Promise<{ records: CatalogueRecord<R>[]; total: number }>;
  findBySlug<R extends CatalogueResource>(
    resource: R,
    slug: string,
  ): Promise<CatalogueEntry<R> | undefined>;
  getStats(): Promise<CatalogueStats>;
  listIndexable(resource: CatalogueResource): Promise<SitemapEntry[]>;
}

export function createCatalogueRepository(sql: Sql): CatalogueRepository {
  return {
    async list<R extends CatalogueResource>(
      resource: R,
      { limit, offset }: { limit: number; offset: number },
    ) {
      const view = sql(RESOURCE_VIEWS[resource]);
      // Finds the page first, so that full records are built only for the rows that are returned.
      const [rows, [count]] = await Promise.all([
        sql<{ doc: CatalogueRecord<R> }[]>`
          SELECT v.doc FROM (
            SELECT slug FROM ${view}
            WHERE status = 'published'
            ORDER BY position, slug
            LIMIT ${limit} OFFSET ${offset}
          ) AS page
          JOIN ${view} AS v USING (slug)
          ORDER BY v.position, v.slug
        `,
        sql<{ total: number }[]>`
          SELECT count(*)::int AS total FROM ${view} WHERE status = 'published'
        `,
      ]);
      return { records: rows.map((row) => row.doc), total: count?.total ?? 0 };
    },

    async findBySlug<R extends CatalogueResource>(resource: R, slug: string) {
      // PostgreSQL text cannot hold a null character, so no record can match.
      if (slug.includes('\0')) {
        return undefined;
      }
      const [row] = await sql<{ doc: CatalogueRecord<R>; is_demo: boolean }[]>`
        SELECT doc, is_demo FROM ${sql(RESOURCE_VIEWS[resource])}
        WHERE slug = ${slug} AND status = 'published'
      `;
      return row ? { record: row.doc, isDemo: row.is_demo } : undefined;
    },

    async getStats() {
      const [stats] = await sql<CatalogueStats[]>`
        SELECT
          (SELECT count(*)::int FROM subjects WHERE status = 'published') AS "subjects",
          (SELECT count(*)::int FROM journals WHERE status = 'published') AS "journals",
          (SELECT count(*)::int FROM articles WHERE status = 'published') AS "articles",
          (SELECT count(*)::int FROM books WHERE status = 'published') AS "books",
          (SELECT count(*)::int FROM catalogue_chapters WHERE status = 'published') AS "chapters",
          (SELECT count(*)::int FROM proceedings WHERE status = 'published') AS "proceedings",
          (SELECT count(*)::int FROM special_issues WHERE status = 'published') AS "specialIssues",
          (SELECT count(*)::int FROM people WHERE status = 'published') AS "people"
      `;
      if (!stats) {
        throw new Error('Catalogue statistics query returned no row.');
      }
      return { ...stats };
    },

    async listIndexable(resource) {
      const rows = await sql<{ slug: string; updated_at: Date }[]>`
        SELECT slug, updated_at FROM ${sql(RESOURCE_VIEWS[resource])}
        WHERE status = 'published' AND NOT is_demo
        ORDER BY position, slug
      `;
      return rows.map((row) => ({ slug: row.slug, updatedAt: row.updated_at }));
    },
  };
}
