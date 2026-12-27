import { randomUUID } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import type { Logger } from '../log';
import { log } from '../log';
import { resolveClientIp } from './rateLimit';

const SAFE_REQUEST_ID_PATTERN = /^[\w.:-]{1,128}$/;

export const SPA_CONTENT_SECURITY_POLICY = {
  defaultSrc: ["'self'"],
  baseUri: ["'self'"],
  scriptSrc: ["'self'", 'https://challenges.cloudflare.com'],
  scriptSrcAttr: ["'none'"],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
  imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
  connectSrc: ["'self'", 'https://challenges.cloudflare.com'],
  frameSrc: ["'self'", 'https://challenges.cloudflare.com'],
  frameAncestors: ["'none'"],
  objectSrc: ["'none'"],
  formAction: ["'self'"],
};

export function createSecureHeadersMiddleware(): MiddlewareHandler {
  return secureHeaders({
    contentSecurityPolicy: SPA_CONTENT_SECURITY_POLICY,
  });
}

/**
 * Sends visitors who arrive over plain http to the https address. Cloudflare reports the
 * visitor's scheme; requests without that header come from inside the server, such as health checks.
 */
export function createHttpsRedirectMiddleware(publicOrigin: string): MiddlewareHandler {
  const enabled = publicOrigin.startsWith('https://');
  return async (c, next) => {
    if (enabled && c.req.header('x-forwarded-proto')?.trim().toLowerCase() === 'http') {
      const { pathname, search } = new URL(c.req.url);
      return c.redirect(`${publicOrigin}${pathname}${search}`, 308);
    }
    await next();
    return undefined;
  };
}

/** API answers may be personal, so only routes that say otherwise can be cached. */
export function createPrivateByDefaultMiddleware(): MiddlewareHandler {
  return async (c, next) => {
    await next();
    if (!c.res.headers.has('Cache-Control')) {
      c.header('Cache-Control', 'private, no-store');
    }
  };
}

export function createRequestIdMiddleware(): MiddlewareHandler {
  const honoRequestId = requestId({
    headerName: 'X-Request-Id',
    limitLength: 128,
    generator: () => randomUUID(),
  });

  return async (c, next) => {
    const incoming = c.req.header('x-request-id');
    if (incoming && !SAFE_REQUEST_ID_PATTERN.test(incoming)) {
      const sanitized = randomUUID();
      c.set('requestId', sanitized);
      c.header('X-Request-Id', sanitized);
      await next();
      return;
    }

    await honoRequestId(c, next);
    const assigned = c.get('requestId');
    if (typeof assigned === 'string' && assigned.length > 0) {
      c.header('X-Request-Id', assigned);
    }
  };
}

export interface RequestLoggerOptions {
  logger?: Logger;
  now?: () => number;
}

export function createRequestLoggerMiddleware(
  options: RequestLoggerOptions = {},
): MiddlewareHandler {
  const logger = options.logger ?? log;
  const now = options.now ?? (() => performance.now());

  return async (c, next) => {
    const startedAt = now();
    await next();
    const durationMs = Number((now() - startedAt).toFixed(2));
    const currentRequestId = c.get('requestId');

    logger.info('request completed', {
      requestId: typeof currentRequestId === 'string' ? currentRequestId : undefined,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs,
      clientIp: resolveClientIp(c),
    });
  };
}
