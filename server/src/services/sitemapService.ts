import type { CatalogueResource } from '@xilvoraink/contracts';
import type { CatalogueRepository } from '../repositories/catalogueRepository';
import { escapeHtml } from '../spa/headInjector';

const PUBLIC_PAGES = [
  '/',
  '/journals',
  '/articles',
  '/books',
  '/chapters',
  '/series',
  '/collections',
  '/proceedings',
  '/special-issues',
  '/call-for-papers',
  '/subjects',
  '/authors',
  '/authors/guidelines',
  '/editorial-board',
  '/open-access',
  '/peer-review',
  '/publication-ethics',
  '/apc',
  '/librarians',
  '/institutions',
  '/about',
  '/contact',
  '/news',
  '/events',
  '/faq',
  '/publish-with-us',
  '/publishing-guidelines',
  '/submit-proposal',
];

const RECORD_PATHS: readonly [CatalogueResource, string][] = [
  ['journals', '/journals'],
  ['articles', '/articles'],
  ['books', '/books'],
  ['chapters', '/chapters'],
  ['proceedings', '/proceedings'],
  ['special-issues', '/special-issues'],
  ['subjects', '/subjects'],
  ['people', '/authors'],
  ['news', '/news'],
];

const PRIVATE_PATHS = [
  '/api/',
  '/admin/',
  '/account',
  '/cart',
  '/checkout',
  '/order-confirmation/',
  '/staff/',
  '/newsletter/',
];

export interface SitemapService {
  renderSitemap(): Promise<string>;
  renderRobots(): string;
}

export function createSitemapService(deps: {
  catalogueRepository: Pick<CatalogueRepository, 'listIndexable'>;
  publicOrigin: string;
}): SitemapService {
  const origin = deps.publicOrigin.trim().replace(/\/+$/, '');

  return {
    async renderSitemap() {
      const records = await Promise.all(
        RECORD_PATHS.map(async ([resource, prefix]) =>
          (await deps.catalogueRepository.listIndexable(resource)).map((entry) => ({
            path: `${prefix}/${encodeURIComponent(entry.slug)}`,
            lastmod: entry.updatedAt.toISOString().slice(0, 10),
          })),
        ),
      );
      const urls = [
        ...PUBLIC_PAGES.map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`),
        ...records
          .flat()
          .map(
            ({ path, lastmod }) =>
              `  <url><loc>${escapeHtml(origin + path)}</loc><lastmod>${lastmod}</lastmod></url>`,
          ),
      ];
      return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        '</urlset>',
        '',
      ].join('\n');
    },
    renderRobots: () =>
      [
        'User-agent: *',
        ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        '',
      ].join('\n'),
  };
}
