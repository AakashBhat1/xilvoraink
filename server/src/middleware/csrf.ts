import type { MiddlewareHandler } from 'hono';
import { fail } from '../http/envelope';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const DEFAULT_LOCAL_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:8787',
  'http://127.0.0.1:8787',
];

function normalizeOrigin(rawOrigin: string): string | null {
  const trimmed = rawOrigin.trim();
  if (trimmed.length === 0 || trimmed.toLowerCase() === 'null') {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export interface CsrfProtectionOptions {
  publicOrigin: string;
  nodeEnv?: 'development' | 'test' | 'production';
  port?: number;
  additionalOrigins?: readonly string[];
  requireOriginAlways?: boolean;
}

export function createCsrfMiddleware(
  options: CsrfProtectionOptions,
): MiddlewareHandler {
  const nodeEnv = options.nodeEnv ?? 'production';
  const allowedOrigins = new Set<string>();

  const normalizedPublicOrigin = normalizeOrigin(options.publicOrigin);
  if (!normalizedPublicOrigin) {
    throw new Error(`Invalid CSRF publicOrigin: "${options.publicOrigin}"`);
  }
  allowedOrigins.add(normalizedPublicOrigin);

  if (nodeEnv === 'development' || nodeEnv === 'test') {
    for (const devOrigin of DEFAULT_LOCAL_DEV_ORIGINS) {
      allowedOrigins.add(devOrigin);
    }
    if (options.port) {
      allowedOrigins.add(`http://localhost:${String(options.port)}`);
      allowedOrigins.add(`http://127.0.0.1:${String(options.port)}`);
    }
  }

  if (options.additionalOrigins) {
    for (const extra of options.additionalOrigins) {
      const normalized = normalizeOrigin(extra);
      if (normalized) {
        allowedOrigins.add(normalized);
      }
    }
  }

  return async (c, next) => {
    const method = c.req.method.toUpperCase();
    if (!MUTATING_METHODS.has(method)) {
      await next();
      return undefined;
    }

    const path = c.req.path;
    if (path !== '/api' && !path.startsWith('/api/')) {
      await next();
      return undefined;
    }

    const secFetchSite = c.req.header('sec-fetch-site')?.trim().toLowerCase();
    if (secFetchSite === 'cross-site') {
      return fail(
        c,
        403,
        'CSRF_ORIGIN_MISMATCH',
        'Cross-origin state-mutating request rejected.',
      );
    }

    const originHeader = c.req.header('origin');
    if (originHeader !== undefined) {
      const normalizedIncoming = normalizeOrigin(originHeader);
      if (!normalizedIncoming || !allowedOrigins.has(normalizedIncoming)) {
        return fail(
          c,
          403,
          'CSRF_ORIGIN_MISMATCH',
          'Cross-origin state-mutating request rejected.',
        );
      }
      await next();
      return undefined;
    }

    const hasCookieHeader = Boolean(c.req.header('cookie')?.trim());
    if (
      options.requireOriginAlways === true ||
      (nodeEnv === 'production' && hasCookieHeader)
    ) {
      return fail(
        c,
        403,
        'CSRF_ORIGIN_MISMATCH',
        'Origin header is required for authenticated state-mutating requests.',
      );
    }

    await next();
    return undefined;
  };
}
