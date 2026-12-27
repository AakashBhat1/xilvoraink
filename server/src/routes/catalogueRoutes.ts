import {
  CATALOGUE_RESOURCE_NAMES,
  catalogueListQuerySchema,
  searchQuerySchema,
  suggestionQuerySchema,
} from '@xilvoraink/contracts';
import { Hono } from 'hono';
import { ok } from '../http/envelope';
import { validateRequest } from '../http/validate';
import type { CatalogueService } from '../services/catalogueService';

const PUBLIC_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=300';

export function createCatalogueRoutes(catalogue: CatalogueService): Hono {
  const router = new Hono();

  router.get('/stats', async (c) => {
    const stats = await catalogue.getStats();
    c.header('Cache-Control', PUBLIC_CACHE_CONTROL);
    return ok(c, stats);
  });

  router.get('/search', validateRequest('query', searchQuerySchema), async (c) => {
    const query = c.req.valid('query');
    const { items, total } = await catalogue.search(query);
    c.header('Cache-Control', PUBLIC_CACHE_CONTROL);
    return ok(c, items, 200, { page: query.page, limit: query.limit, total });
  });

  router.get('/search/suggestions', validateRequest('query', suggestionQuerySchema), async (c) => {
    const { q, limit } = c.req.valid('query');
    const suggestions = await catalogue.suggest(q, limit);
    c.header('Cache-Control', PUBLIC_CACHE_CONTROL);
    return ok(c, suggestions);
  });

  for (const resource of CATALOGUE_RESOURCE_NAMES) {
    router.get(`/${resource}`, validateRequest('query', catalogueListQuerySchema), async (c) => {
      const { page, limit } = c.req.valid('query');
      const { records, total } = await catalogue.list(resource, { page, limit });
      c.header('Cache-Control', PUBLIC_CACHE_CONTROL);
      return ok(c, records, 200, { page, limit, total });
    });

    router.get(`/${resource}/:slug`, async (c) => {
      const record = await catalogue.getBySlug(resource, c.req.param('slug'));
      c.header('Cache-Control', PUBLIC_CACHE_CONTROL);
      return ok(c, record);
    });
  }

  return router;
}
