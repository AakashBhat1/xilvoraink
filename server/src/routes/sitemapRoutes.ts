import { Hono } from 'hono';
import type { SitemapService } from '../services/sitemapService';

const CACHE_CONTROL = 'public, max-age=3600';

export function createSitemapRoutes(sitemap: SitemapService): Hono {
  const router = new Hono();

  router.get('/sitemap.xml', async (c) => {
    const xml = await sitemap.renderSitemap();
    return c.body(xml, 200, {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': CACHE_CONTROL,
    });
  });

  router.get('/robots.txt', (c) =>
    c.text(sitemap.renderRobots(), 200, { 'Cache-Control': CACHE_CONTROL }),
  );

  return router;
}
