import { Hono } from 'hono';
import type { SessionVariables } from './middleware/session';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import type { RequestIdVariables } from 'hono/request-id';
import type { ErrorStatusCode } from './http/envelope';
import { fail } from './http/envelope';
import { AppError } from './http/errors';
import type { Logger } from './log';
import { log } from './log';
import { createCsrfMiddleware } from './middleware/csrf';
import { createRateLimiter } from './middleware/rateLimit';
import {
  createHttpsRedirectMiddleware,
  createPrivateByDefaultMiddleware,
  createRequestIdMiddleware,
  createRequestLoggerMiddleware,
  createSecureHeadersMiddleware,
} from './middleware/security';
import { createCatalogueRoutes } from './routes/catalogueRoutes';
import { createHealthRoutes } from './routes/healthRoutes';
import { createSitemapRoutes } from './routes/sitemapRoutes';
import type { CatalogueService } from './services/catalogueService';
import type { HealthService } from './services/healthService';
import type { SitemapService } from './services/sitemapService';
import {
  registerSpaHandler,
  type HeadMetaResolver,
} from './spa/spaHandler';

export interface CreateAppOptions {
  healthService: HealthService;
  catalogueService?: CatalogueService;
  sitemapService?: SitemapService;
  accountRoutes?: Hono<{ Variables: SessionVariables }>;
  publicOrigin?: string;
  nodeEnv?: 'development' | 'test' | 'production';
  port?: number;
  webDistDir?: string;
  headMetaResolver?: HeadMetaResolver;
  logger?: Logger;
  /** Asks search engines to leave the whole site out. */
  hiddenFromSearch?: boolean;
  apiBodyLimitBytes?: number;
  apiRateLimit?: {
    limit: number;
    windowMs: number;
    now?: () => number;
  };
  configureApiV1?: (apiV1: Hono<{ Variables: RequestIdVariables }>) => void;
}

function mapHttpExceptionStatus(status: number): {
  status: ErrorStatusCode;
  code: string;
} {
  switch (status) {
    case 400:
      return { status: 400, code: 'BAD_REQUEST' };
    case 401:
      return { status: 401, code: 'UNAUTHORIZED' };
    case 403:
      return { status: 403, code: 'FORBIDDEN' };
    case 404:
      return { status: 404, code: 'NOT_FOUND' };
    case 405:
      return { status: 405, code: 'METHOD_NOT_ALLOWED' };
    case 409:
      return { status: 409, code: 'CONFLICT' };
    case 413:
      return { status: 413, code: 'PAYLOAD_TOO_LARGE' };
    case 415:
      return { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE' };
    case 422:
      return { status: 422, code: 'UNPROCESSABLE_ENTITY' };
    case 429:
      return { status: 429, code: 'RATE_LIMITED' };
    case 503:
      return { status: 503, code: 'SERVICE_UNAVAILABLE' };
    default:
      return { status: 500, code: 'INTERNAL_ERROR' };
  }
}

export function createApp(
  options: CreateAppOptions,
): Hono<{ Variables: RequestIdVariables }> {
  const {
    healthService,
    catalogueService,
    sitemapService,
    accountRoutes,
    publicOrigin = 'https://xilvoraink.ideasfreshly.store',
    nodeEnv = 'production',
    port,
    webDistDir,
    headMetaResolver,
    logger = log,
    hiddenFromSearch = false,
    apiBodyLimitBytes = 1024 * 1024,
    apiRateLimit = { limit: 300, windowMs: 60_000 },
    configureApiV1,
  } = options;

  const app = new Hono<{ Variables: RequestIdVariables }>();

  app.use('*', createRequestIdMiddleware());
  app.use('*', createRequestLoggerMiddleware({ logger }));
  app.use('*', createSecureHeadersMiddleware());
  app.use('*', createHttpsRedirectMiddleware(publicOrigin));
  if (hiddenFromSearch) {
    app.use('*', async (c, next) => {
      await next();
      c.header('X-Robots-Tag', 'noindex');
    });
  }
  app.use('/api/*', createPrivateByDefaultMiddleware());

  const rateLimiter = createRateLimiter({
    keyPrefix: 'api',
    limit: apiRateLimit.limit,
    windowMs: apiRateLimit.windowMs,
    now: apiRateLimit.now,
  });

  app.use('/api/*', rateLimiter.middleware);
  app.use(
    '/api/*',
    createCsrfMiddleware({
      publicOrigin,
      nodeEnv,
      port,
    }),
  );
  app.use(
    '/api/*',
    bodyLimit({
      maxSize: apiBodyLimitBytes,
      onError: (c) =>
        fail(
          c,
          413,
          'PAYLOAD_TOO_LARGE',
          'Request body exceeds maximum allowed size.',
        ),
    }),
  );

  const rootHealthRoutes = createHealthRoutes(healthService);
  app.route('/', rootHealthRoutes);

  const apiV1 = new Hono<{ Variables: RequestIdVariables }>();
  apiV1.route('/', createHealthRoutes(healthService));
  if (catalogueService) {
    apiV1.route('/', createCatalogueRoutes(catalogueService));
  }
  if (accountRoutes) {
    apiV1.route('/', accountRoutes);
  }
  if (configureApiV1) {
    configureApiV1(apiV1);
  }
  app.route('/api/v1', apiV1);

  if (sitemapService) {
    app.route('/', createSitemapRoutes(sitemapService));
  }

  registerSpaHandler(app, {
    webDistDir,
    publicOrigin,
    headMetaResolver,
  });

  app.notFound((c) => fail(c, 404, 'NOT_FOUND', 'Resource not found.'));

  app.onError((error, c) => {
    if (error instanceof AppError) {
      return fail(c, error.status, error.code, error.message, error.fields);
    }

    if (error instanceof HTTPException && error.status < 500) {
      const mapped = mapHttpExceptionStatus(error.status);
      return fail(
        c,
        mapped.status,
        mapped.code,
        error.message || 'Request rejected.',
      );
    }

    logger.error('unhandled request error', {
      requestId: c.get('requestId'),
      method: c.req.method,
      path: c.req.path,
      error,
    });
    return fail(
      c,
      500,
      'INTERNAL_ERROR',
      'An unexpected internal server error occurred.',
    );
  });

  return app;
}
