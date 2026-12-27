import type {
  SearchQuery,
  SearchResultItem,
  SearchSuggestion,
  SortOption,
} from '@xilvoraink/contracts';
import type { PendingQuery, Row } from 'postgres';
import type { Sql } from '../db/client';

type Fragment = PendingQuery<Row[]>;

/** Search text already normalised by the service: lower-cased, trimmed and split. */
export interface SearchTerms {
  phrase: string;
  tokens: readonly string[];
  /** Alternatives of an explicit `a OR b` query; empty when the query has no OR. */
  branches: readonly string[];
}

export interface SearchRepository {
  search(
    query: SearchQuery,
    terms: SearchTerms,
  ): Promise<{ items: SearchResultItem[]; total: number }>;
  suggest(phrase: string, limit: number): Promise<SearchSuggestion[]>;
}

const SCOPE_ENTITY = {
  articles: 'article',
  journals: 'journal',
  books: 'book',
  chapters: 'chapter',
  proceedings: 'proceedings',
  authors: 'author',
  topics: 'subject',
} as const;

function likePattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, '\\$&')}%`;
}

export function createSearchRepository(sql: Sql): SearchRepository {
  const joinWith = (parts: readonly Fragment[], separator: Fragment): Fragment =>
    parts.reduce((all, part, index) => (index === 0 ? part : sql`${all}${separator}${part}`));

  const containsAll = (tokens: readonly string[]): Fragment =>
    joinWith(
      tokens.map((token) => sql`l_all LIKE ${likePattern(token)}`),
      sql` AND `,
    );

  /** Every filter is on a column that is NULL or empty for content types it does not apply to. */
  const buildFilters = (query: SearchQuery): Fragment => {
    const filters: Fragment[] = [sql`true`];
    if (query.scope !== 'all') {
      filters.push(sql`entity_type = ${SCOPE_ENTITY[query.scope]}`);
    }
    if (query.subject.length > 0) {
      filters.push(sql`subject_slugs && ${query.subject}::text[]`);
    }
    if (query.access.length > 0) {
      filters.push(sql`access_model = ANY (${query.access}::text[])`);
    }
    if (query.articleType.length > 0) {
      filters.push(sql`article_type = ANY (${query.articleType}::text[])`);
    }
    if (query.bookType.length > 0) {
      filters.push(sql`book_type = ANY (${query.bookType}::text[])`);
    }
    if (query.journal.length > 0) {
      filters.push(sql`journal_slugs && ${query.journal}::text[]`);
    }
    if (query.publicationType.length > 0) {
      filters.push(sql`publication_type = ANY (${query.publicationType}::text[])`);
    }
    if (query.frequency.length > 0) {
      filters.push(sql`frequency = ANY (${query.frequency}::text[])`);
    }
    if (query.location.length > 0) {
      const locations = query.location.map((value) => value.toLowerCase());
      filters.push(sql`lower(location) = ANY (${locations}::text[])`);
    }
    if (query.yearFrom !== undefined) {
      filters.push(sql`year >= ${query.yearFrom}`);
    }
    if (query.yearTo !== undefined) {
      filters.push(sql`year <= ${query.yearTo}`);
    }
    if (query.maxPriceUsd !== undefined) {
      filters.push(sql`min_price_usd <= ${query.maxPriceUsd}`);
    }
    if (query.author) {
      filters.push(
        sql`EXISTS (SELECT 1 FROM unnest(people) AS p(v) WHERE lower(p.v) LIKE ${likePattern(query.author.toLowerCase())})`,
      );
    }
    if (query.identifier) {
      filters.push(
        sql`EXISTS (SELECT 1 FROM unnest(identifiers) AS i(v) WHERE lower(i.v) LIKE ${likePattern(query.identifier.toLowerCase())})`,
      );
    }
    if (query.letter && query.letter.toLowerCase() !== 'all') {
      filters.push(sql`upper(left(btrim(title), 1)) = ${query.letter.toUpperCase()}`);
    }
    return joinWith(filters, sql` AND `);
  };

  /**
   * Exact text matches rank first, weighted by where the words appear (title and identifiers
   * highest). Records found only through full-text stemming ("policies" for "policy") follow.
   */
  const buildScore = (terms: SearchTerms, literalMatch: Fragment): Fragment => {
    const { phrase, tokens } = terms;
    return sql`
      CASE WHEN ${literalMatch} THEN
        10
        + CASE
            WHEN l_title = ${phrase} THEN 140
            WHEN starts_with(l_title, ${phrase}) THEN 90
            WHEN strpos(l_title, ${phrase}) > 0 THEN 65
            ELSE 0
          END
        + CASE WHEN strpos(l_identifiers, ${phrase}) > 0 THEN 110 ELSE 0 END
        + (
            SELECT coalesce(sum(
              CASE WHEN strpos(l_title, t) > 0 THEN 30 ELSE 0 END
              + CASE WHEN strpos(l_identifiers, t) > 0 THEN 40 ELSE 0 END
              + CASE WHEN strpos(l_keywords, t) > 0 THEN 22 ELSE 0 END
              + CASE WHEN strpos(l_people, t) > 0 THEN 20 ELSE 0 END
              + CASE WHEN strpos(l_subjects, t) > 0 THEN 16 ELSE 0 END
              + CASE WHEN strpos(l_container, t) > 0 THEN 14 ELSE 0 END
              + CASE WHEN strpos(l_body, t) > 0 THEN 8 ELSE 0 END
            ), 0)
            FROM unnest(${tokens as string[]}::text[]) AS q(t)
          )
      ELSE ts_rank(search, websearch_to_tsquery('english', ${phrase}))
      END::float8
    `;
  };

  const title = sql`title COLLATE "en-x-icu"`;
  const SORTS: Record<SortOption, Fragment> = {
    relevance: sql`score DESC, coalesce(citations_count, 0) DESC, coalesce(year, 0) DESC, ${title}`,
    newest: sql`coalesce(year, 0) DESC, ${title}`,
    oldest: sql`coalesce(year, 9999), ${title}`,
    'title-asc': title,
    'title-desc': sql`${title} DESC`,
    'most-cited': sql`coalesce(citations_count, 0) DESC, score DESC, ${title}`,
  };

  return {
    async search(query, terms) {
      const filters = buildFilters(query);
      const hasText = terms.tokens.length > 0;
      const literalMatch = !hasText
        ? sql`true`
        : terms.branches.length > 0
          ? sql`(${joinWith(
              terms.branches.map((branch) => sql`l_all LIKE ${likePattern(branch)}`),
              sql` OR `,
            )})`
          : sql`(${containsAll(terms.tokens)})`;
      const matches = hasText
        ? sql`(${literalMatch} OR search @@ websearch_to_tsquery('english', ${terms.phrase}))`
        : sql`true`;
      const score = hasText ? buildScore(terms, literalMatch) : sql`1::float8`;

      const [rows, [count]] = await Promise.all([
        sql<{ item: SearchResultItem }[]>`
          SELECT jsonb_strip_nulls(jsonb_build_object(
            'entityType', entity_type, 'id', id, 'slug', slug, 'url', url, 'title', title,
            'subtitle', subtitle, 'snippet', snippet, 'year', year, 'accessModel', access_model,
            'badgeLabel', badge_label, 'subjectSlugs', subject_slugs,
            'citationsCount', citations_count, 'relevanceScore', score)) AS item
          FROM (
            SELECT *, ${score} AS score
            FROM search_documents
            WHERE ${filters} AND ${matches}
          ) AS matched
          ORDER BY ${SORTS[query.sort]}, entity_type, slug
          LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}
        `,
        sql<{ total: number }[]>`
          SELECT count(*)::int AS total FROM search_documents WHERE ${filters} AND ${matches}
        `,
      ]);
      return { items: rows.map((row) => row.item), total: count?.total ?? 0 };
    },

    async suggest(phrase, limit) {
      const pattern = likePattern(phrase);
      const rows = await sql<SearchSuggestion[]>`
        SELECT title AS label, url AS "to",
          CASE entity_type
            WHEN 'subject' THEN 'Topic'
            WHEN 'journal' THEN 'Journal'
            WHEN 'article' THEN 'Article'
            WHEN 'book' THEN 'Book'
            WHEN 'chapter' THEN 'Book Chapter'
            WHEN 'proceedings' THEN 'Proceedings'
            ELSE 'Author'
          END AS category
        FROM search_documents
        WHERE l_title LIKE ${pattern}
          OR l_identifiers LIKE ${pattern}
          OR (entity_type <> 'journal' AND l_keywords LIKE ${pattern})
          OR (entity_type = 'author' AND l_people LIKE ${pattern})
        ORDER BY
          CASE entity_type
            WHEN 'subject' THEN 20
            WHEN 'journal' THEN 15
            WHEN 'author' THEN 12
            WHEN 'article' THEN 10
            WHEN 'book' THEN 10
            ELSE 5
          END
          + CASE
              WHEN lower(title) = ${phrase} THEN 100
              WHEN starts_with(lower(title), ${phrase}) THEN 60
              WHEN strpos(lower(title), ${phrase}) > 0 THEN 35
              ELSE 15
            END DESC,
          ${title}
        LIMIT ${limit}
      `;
      return rows.map((row) => ({ label: row.label, category: row.category, to: row.to }));
    },
  };
}
