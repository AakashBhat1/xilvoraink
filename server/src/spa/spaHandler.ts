import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import type { Context, Hono } from 'hono';
import type { RequestIdVariables } from 'hono/request-id';
import { fail } from '../http/envelope';
import { injectHeadMeta, type PageHeadMeta } from './headInjector';

export type HeadMetaResolver = (
  requestPath: string,
  c: Context,
) => Promise<PageHeadMeta | undefined> | PageHeadMeta | undefined;

export interface SpaHandlerOptions {
  webDistDir?: string;
  publicOrigin: string;
  headMetaResolver?: HeadMetaResolver;
}

const IMMUTABLE_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable';

export function registerSpaHandler(
  app: Hono<{ Variables: RequestIdVariables }>,
  options: SpaHandlerOptions,
): void {
  const { webDistDir, publicOrigin, headMetaResolver } = options;

  app.all('/api', (c) =>
    fail(c, 404, 'NOT_FOUND', 'API endpoint not found.'),
  );
  app.all('/api/*', (c) =>
    fail(c, 404, 'NOT_FOUND', 'API endpoint not found.'),
  );

  if (webDistDir && existsSync(webDistDir)) {
    app.use(
      '/assets/*',
      serveStatic({
        root: webDistDir,
        onFound: (_assetPath, c) => {
          c.header('Cache-Control', IMMUTABLE_ASSET_CACHE_CONTROL);
        },
      }),
    );
  }

  app.all('/assets/*', (c) => {
    // A cached refusal would outlive the deploy that brings the file back.
    c.header('Cache-Control', 'no-store');
    return fail(c, 404, 'NOT_FOUND', 'Static asset not found.');
  });

  const indexHtmlPath = webDistDir
    ? path.join(webDistDir, 'index.html')
    : undefined;
  const cachedIndexTemplate =
    indexHtmlPath && existsSync(indexHtmlPath)
      ? readFileSync(indexHtmlPath, 'utf8')
      : undefined;

  const renderSpaDocument = async (c: Context): Promise<Response> => {
    if (!cachedIndexTemplate) {
      return fail(c, 404, 'NOT_FOUND', 'Frontend bundle is not available.');
    }

    const resolvedMeta = headMetaResolver
      ? await headMetaResolver(c.req.path, c)
      : undefined;

    const mergedMeta: PageHeadMeta = {
      canonicalPath: resolvedMeta?.canonicalPath ?? c.req.path,
      ...resolvedMeta,
    };

    const html = injectHeadMeta(cachedIndexTemplate, publicOrigin, mergedMeta);

    const status = resolvedMeta?.status ?? 200;

    c.header('Content-Type', 'text/html; charset=utf-8');
    c.header('Cache-Control', 'no-cache');

    if (c.req.method === 'HEAD') {
      c.header('Content-Length', String(Buffer.byteLength(html, 'utf8')));
      return c.body(null, status);
    }

    return c.body(html, status);
  };

  app.on(['GET', 'HEAD'], '*', renderSpaDocument);
}
