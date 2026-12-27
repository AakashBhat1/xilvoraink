import type { CatalogueRecord, CatalogueResource } from '@xilvoraink/contracts';
import type { Logger } from '../log';
import type { ExtraHeadMetaTag, OpenGraphType, PageHeadMeta } from '../spa/headInjector';
import type { CatalogueService } from './catalogueService';

const SITE_NAME = 'Xilvora Ink';
const MAX_DESCRIPTION_LENGTH = 300;

/** Fixed pages that share a URL prefix with catalogue records. */
const FIXED_PATHS = new Set(['/authors/guidelines']);

interface PageRoute<R extends CatalogueResource> {
  resource: R;
  pattern: RegExp;
  ogType: OpenGraphType;
  describe: (record: CatalogueRecord<R>) => {
    title: string;
    description: string;
    canonicalPath: string;
    citation?: ExtraHeadMetaTag[];
  };
}

function route<R extends CatalogueResource>(definition: PageRoute<R>): PageRoute<R> {
  return definition;
}

const tag = (name: string, content: string | number): ExtraHeadMetaTag => ({
  name,
  content: String(content),
});

/** Google Scholar expects YYYY/MM/DD. */
const scholarDate = (isoDate: string): string => isoDate.replaceAll('-', '/');

function pageRange(pages: string): ExtraHeadMetaTag[] {
  const [first, last] = pages.split(/\s*[–—-]\s*/);
  return [
    ...(first ? [tag('citation_firstpage', first)] : []),
    ...(last ? [tag('citation_lastpage', last)] : []),
  ];
}

const authorTags = (authors: readonly { name: string }[]): ExtraHeadMetaTag[] =>
  authors.map((author) => tag('citation_author', author.name));

const PAGE_ROUTES = [
  route({
    resource: 'articles',
    pattern: /^\/articles\/([^/]+)(?:\/pdf)?$/,
    ogType: 'article',
    describe: (a) => ({
      title: a.title,
      description: a.abstract,
      canonicalPath: `/articles/${a.slug}`,
      citation: [
        tag('citation_title', a.title),
        ...authorTags(a.authors),
        tag('citation_publication_date', scholarDate(a.publishedDate)),
        tag('citation_journal_title', a.journalTitle),
        tag('citation_volume', a.volume),
        tag('citation_issue', a.issue),
        ...pageRange(a.pages),
        tag('citation_doi', a.sampleDoi),
      ],
    }),
  }),
  route({
    resource: 'journals',
    pattern: /^\/journals\/([^/]+)$/,
    ogType: 'website',
    describe: (j) => ({
      title: j.title,
      description: j.description,
      canonicalPath: `/journals/${j.slug}`,
    }),
  }),
  route({
    resource: 'journals',
    pattern: /^\/journals\/([^/]+)\/issues$/,
    ogType: 'website',
    describe: (j) => ({
      title: `${j.title}: Volumes & Issues`,
      description: `Browse the volumes and issues of ${j.title}.`,
      canonicalPath: `/journals/${j.slug}/issues`,
    }),
  }),
  route({
    resource: 'journals',
    pattern: /^\/journals\/([^/]+)\/editorial-board$/,
    ogType: 'website',
    describe: (j) => ({
      title: `${j.title}: Editorial Board`,
      description: `Editors and editorial board members of ${j.title}.`,
      canonicalPath: `/journals/${j.slug}/editorial-board`,
    }),
  }),
  route({
    resource: 'books',
    pattern: /^\/books\/([^/]+)$/,
    ogType: 'book',
    describe: (b) => ({
      title: b.subtitle ? `${b.title}: ${b.subtitle}` : b.title,
      description: b.synopsis,
      canonicalPath: `/books/${b.slug}`,
      citation: [
        tag('citation_title', b.title),
        ...authorTags(b.authors),
        tag('citation_publication_date', scholarDate(b.publishedDate)),
        tag('citation_isbn', b.sampleIsbn),
        tag('citation_doi', b.sampleDoi),
        tag('citation_publisher', SITE_NAME),
      ],
    }),
  }),
  route({
    resource: 'chapters',
    pattern: /^\/(?:chapters|books\/[^/]+\/chapters)\/([^/]+)$/,
    ogType: 'article',
    describe: (c) => ({
      title: c.title,
      description: c.abstract,
      canonicalPath: `/chapters/${c.slug}`,
      citation: [
        tag('citation_title', c.title),
        ...authorTags(c.authors),
        tag('citation_publication_date', c.year),
        tag('citation_inbook_title', c.bookTitle),
        ...pageRange(c.pages),
        tag('citation_doi', c.sampleDoi),
      ],
    }),
  }),
  route({
    resource: 'proceedings',
    pattern: /^\/proceedings\/([^/]+)$/,
    ogType: 'book',
    describe: (p) => ({
      title: p.title,
      description: p.overview,
      canonicalPath: `/proceedings/${p.slug}`,
      citation: [
        tag('citation_title', p.title),
        ...p.editors.map((editor) => tag('citation_editor', editor.name)),
        tag('citation_publication_date', p.year),
        tag('citation_conference_title', p.conferenceName),
        tag('citation_isbn', p.sampleIsbn),
        tag('citation_doi', p.sampleDoi),
      ],
    }),
  }),
  route({
    resource: 'special-issues',
    pattern: /^\/special-issues\/([^/]+)$/,
    ogType: 'website',
    describe: (s) => ({
      title: s.title,
      description: s.summary,
      canonicalPath: `/special-issues/${s.slug}`,
    }),
  }),
  route({
    resource: 'subjects',
    pattern: /^\/subjects\/([^/]+)$/,
    ogType: 'website',
    describe: (s) => ({
      title: s.name,
      description: s.overview,
      canonicalPath: `/subjects/${s.slug}`,
    }),
  }),
  route({
    resource: 'people',
    pattern: /^\/authors\/([^/]+)$/,
    ogType: 'profile',
    describe: (p) => ({
      title: p.name,
      description: p.bio,
      canonicalPath: `/authors/${p.slug}`,
    }),
  }),
  route({
    resource: 'news',
    pattern: /^\/news\/([^/]+)$/,
    ogType: 'article',
    describe: (n) => ({
      title: n.title,
      description: n.summary,
      canonicalPath: `/news/${n.slug}`,
    }),
  }),
] as unknown as readonly PageRoute<CatalogueResource>[];

function truncate(text: string): string {
  return text.length <= MAX_DESCRIPTION_LENGTH
    ? text
    : `${text.slice(0, MAX_DESCRIPTION_LENGTH - 1).trimEnd()}…`;
}

function decodeSegment(segment: string): string | undefined {
  try {
    return decodeURIComponent(segment);
  } catch {
    // Malformed percent-encoding can never name a record.
    return undefined;
  }
}

export interface PageMetaService {
  resolve(requestPath: string): Promise<PageHeadMeta | undefined>;
}

export function createPageMetaService(deps: {
  catalogue: Pick<CatalogueService, 'find'>;
  logger: Logger;
}): PageMetaService {
  return {
    async resolve(requestPath) {
      const path = requestPath.length > 1 ? requestPath.replace(/\/+$/, '') : requestPath;
      if (FIXED_PATHS.has(path)) {
        return undefined;
      }

      for (const page of PAGE_ROUTES) {
        const segment = page.pattern.exec(path)?.[1];
        if (segment === undefined) {
          continue;
        }
        const slug = decodeSegment(segment);
        if (slug === undefined) {
          return { status: 404, extraMeta: [tag('robots', 'noindex')] };
        }
        try {
          const entry = await deps.catalogue.find(page.resource, slug);
          if (!entry) {
            return { status: 404, extraMeta: [tag('robots', 'noindex')] };
          }
          const { title, description, canonicalPath, citation = [] } = page.describe(entry.record);
          return {
            title: `${title} | ${SITE_NAME}`,
            description: truncate(description),
            canonicalPath,
            ogType: page.ogType,
            // Demo records are fictional: keep them out of Google and Google Scholar.
            extraMeta: [...citation, ...(entry.isDemo ? [tag('robots', 'noindex')] : [])],
          };
        } catch (error: unknown) {
          // The page itself still works without injected metadata, so serve it and log the fault.
          deps.logger.error('page metadata lookup failed', { path, error });
          return undefined;
        }
      }
      return undefined;
    },
  };
}
