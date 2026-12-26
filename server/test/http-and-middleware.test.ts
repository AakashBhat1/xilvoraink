import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import { createApp } from '../src/app';
import {
  fail,
  ok,
  type ApiErrorEnvelope,
  type ApiSuccessEnvelope,
  type ErrorStatusCode,
} from '../src/http/envelope';
import { AppError } from '../src/http/errors';
import { validateRequest } from '../src/http/validate';
import { createLogger } from '../src/log';
import { createCsrfMiddleware } from '../src/middleware/csrf';
import { createRateLimiter, resolveClientIp } from '../src/middleware/rateLimit';
import type { HealthService } from '../src/services/healthService';

const stubHealthService: HealthService = {
  getLiveness: () => ({
    status: 'alive',
    service: 'xilvoraink-server',
    timestamp: '2026-05-01T00:00:00.000Z',
  }),
  getReadiness: async () => ({
    ready: true,
    status: 'ready',
    database: 'connected',
    migrationsApplied: 1,
    timestamp: '2026-05-01T00:00:00.000Z',
  }),
};

describe('HTTP envelope, AppError helpers & Zod validation wrapper', () => {
  it('returns standard success and paginated envelopes and forbids HTTP < 400 in fail()', async () => {
    const app = new Hono();
    app.get('/items', (c) =>
      ok(c, [{ id: '1' }], 200, {
        page: 1,
        pageSize: 20,
        total: 1,
        totalPages: 1,
      }),
    );
    app.get('/bad-fail', (c) =>
      fail(c, 200 as unknown as ErrorStatusCode, 'BROKEN', 'Never 200'),
    );

    const res = await app.request('/items');
    expect(res.status).toBe(200);
    const body = (await res.json()) as ApiSuccessEnvelope<Array<{ id: string }>>;
    expect(body).toEqual({
      success: true,
      data: [{ id: '1' }],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    const badFailRes = await app.request('/bad-fail');
    expect(badFailRes.status).toBe(500);
  });

  it('maps every AppError factory and HTTPException through createApp onError', async () => {
    const silentLogger = createLogger({
      stdout: { write: () => {} },
      stderr: { write: () => {} },
    });

    const app = createApp({
      healthService: stubHealthService,
      logger: silentLogger,
      configureApiV1: (v1) => {
        v1.get('/err/:kind', (c) => {
          const kind = c.req.param('kind');
          switch (kind) {
            case '400':
              throw AppError.badRequest('Invalid filter', 'BAD_FILTER', {
                filter: 'unsupported',
              });
            case '401':
              throw AppError.unauthorized();
            case '403':
              throw AppError.forbidden();
            case '404':
              throw AppError.notFound();
            case '409':
              throw AppError.conflict('Cannot transition draft -> published');
            case '413':
              throw AppError.payloadTooLarge();
            case '422':
              throw AppError.unprocessable('Invalid DOI', 'INVALID_DOI', {
                doi: 'bad format',
              });
            case '429':
              throw AppError.rateLimited();
            case '503':
              throw AppError.serviceUnavailable();
            case 'http-401':
              throw new HTTPException(401, { message: 'Session expired.' });
            default:
              throw new Error('unexpected database crash');
          }
        });
      },
    });

    const cases: ReadonlyArray<[string, number, string]> = [
      ['400', 400, 'BAD_FILTER'],
      ['401', 401, 'UNAUTHORIZED'],
      ['403', 403, 'FORBIDDEN'],
      ['404', 404, 'NOT_FOUND'],
      ['409', 409, 'CONFLICT'],
      ['413', 413, 'PAYLOAD_TOO_LARGE'],
      ['422', 422, 'INVALID_DOI'],
      ['429', 429, 'RATE_LIMITED'],
      ['503', 503, 'SERVICE_UNAVAILABLE'],
      ['http-401', 401, 'UNAUTHORIZED'],
      ['500', 500, 'INTERNAL_ERROR'],
    ];

    for (const [kind, expectedStatus, expectedCode] of cases) {
      const response = await app.request(`/api/v1/err/${kind}`);
      expect(response.status).toBe(expectedStatus);
      const payload = (await response.json()) as ApiErrorEnvelope;
      expect(payload.success).toBe(false);
      expect(payload.error.code).toBe(expectedCode);
    }
  });

  it('validates JSON and query payloads with Zod v4 strictObject and returns 400 VALIDATION_ERROR', async () => {
    const schema = z.strictObject({
      title: z.string().min(3),
      author: z.strictObject({
        email: z.string().email(),
      }),
    });

    const app = new Hono();
    app.post('/submit', validateRequest('json', schema), (c) =>
      ok(c, c.req.valid('json'), 201),
    );

    const invalidRes = await app.request('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Hi',
        author: { email: 'not-an-email' },
        unexpectedField: true,
      }),
    });

    expect(invalidRes.status).toBe(400);
    const errBody = (await invalidRes.json()) as ApiErrorEnvelope;
    expect(errBody.success).toBe(false);
    expect(errBody.error.code).toBe('VALIDATION_ERROR');
    expect(errBody.error.message).toBe('Request validation failed.');
    expect(errBody.error.fields?.title).toBeDefined();
    expect(errBody.error.fields?.['author.email']).toBeDefined();
    expect(errBody.error.fields?.unexpectedField).toBeDefined();

    const validRes = await app.request('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Quantum Jurisprudence',
        author: { email: 'scholar@oxford.ac.uk' },
      }),
    });
    expect(validRes.status).toBe(201);
  });
});

describe('security headers, requestId, bodyLimit, rateLimit & CSRF middleware', () => {
  it('applies CSP headers without script unsafe-inline, echoes safe X-Request-Id, and sanitizes unsafe request IDs', async () => {
    const infoLogs: Array<Record<string, unknown>> = [];
    const logger = createLogger({
      stdout: {
        write: (line) => {
          infoLogs.push(JSON.parse(line) as Record<string, unknown>);
        },
      },
      stderr: { write: () => {} },
    });

    const app = createApp({
      healthService: stubHealthService,
      logger,
      apiBodyLimitBytes: 128,
      configureApiV1: (v1) => {
        v1.post('/echo', async (c) => ok(c, await c.req.json()));
      },
    });

    const res = await app.request('/health', {
      headers: {
        'X-Request-Id': 'req-client-001',
        'CF-Connecting-IP': '203.0.113.45',
      },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('X-Request-Id')).toBe('req-client-001');

    const csp = res.headers.get('Content-Security-Policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' https://challenges.cloudflare.com");
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com");

    expect(infoLogs).toHaveLength(1);
    expect(infoLogs[0]).toMatchObject({
      message: 'request completed',
      requestId: 'req-client-001',
      method: 'GET',
      path: '/health',
      status: 200,
      clientIp: '203.0.113.45',
    });

    // Unsafe request ID with spaces/control chars gets replaced with UUID
    const unsafeRes = await app.request('/health', {
      headers: { 'X-Request-Id': 'bad id with spaces!' },
    });
    const generatedId = unsafeRes.headers.get('X-Request-Id') ?? '';
    expect(generatedId).not.toBe('bad id with spaces!');
    expect(generatedId.length).toBeGreaterThan(20);

    // Body limit check on /api/*
    const oversizedRes = await app.request('/api/v1/echo', {
      method: 'POST',
      headers: {
        Origin: 'https://xilvoraink.ideasfreshly.store',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ payload: 'x'.repeat(300) }),
    });
    expect(oversizedRes.status).toBe(413);
    const oversizedJson = (await oversizedRes.json()) as ApiErrorEnvelope;
    expect(oversizedJson.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('enforces per-IP rate limits using CF-Connecting-IP, sets Retry-After on 429, and sweeps expired buckets', async () => {
    expect(() => createRateLimiter({ limit: 0, windowMs: 1000 })).toThrow(
      RangeError,
    );
    expect(() => createRateLimiter({ limit: 5, windowMs: 0 })).toThrow(
      RangeError,
    );

    let clock = 1_700_000_000_000;
    const limiter = createRateLimiter({
      limit: 2,
      windowMs: 10_000,
      cleanupIntervalMs: 10_000,
      maxBuckets: 3,
      now: () => clock,
    });

    const app = new Hono();
    app.use('*', limiter.middleware);
    app.get('/ping', (c) => ok(c, { ip: resolveClientIp(c) }));

    const r1 = await app.request('/ping', {
      headers: { 'CF-Connecting-IP': '198.51.100.10' },
    });
    expect(r1.status).toBe(200);
    expect(r1.headers.get('X-RateLimit-Limit')).toBe('2');
    expect(r1.headers.get('X-RateLimit-Remaining')).toBe('1');

    const r2 = await app.request('/ping', {
      headers: { 'CF-Connecting-IP': '198.51.100.10' },
    });
    expect(r2.status).toBe(200);
    expect(r2.headers.get('X-RateLimit-Remaining')).toBe('0');

    const r3 = await app.request('/ping', {
      headers: { 'CF-Connecting-IP': '198.51.100.10' },
    });
    expect(r3.status).toBe(429);
    expect(r3.headers.get('X-RateLimit-Remaining')).toBe('0');
    expect(r3.headers.get('Retry-After')).toBe('10');
    const r3Body = (await r3.json()) as ApiErrorEnvelope;
    expect(r3Body.error.code).toBe('RATE_LIMITED');

    // Different IP gets independent bucket
    const otherIpRes = await app.request('/ping', {
      headers: { 'CF-Connecting-IP': '198.51.100.22' },
    });
    expect(otherIpRes.status).toBe(200);
    expect(limiter.getActiveBucketCount()).toBe(2);

    // Advance past window expiry; next request sweeps expired buckets automatically
    clock += 15_000;
    const afterExpiryRes = await app.request('/ping');
    expect(afterExpiryRes.status).toBe(200);
    expect(limiter.getActiveBucketCount()).toBe(1);
  });

  it('enforces CSRF Origin checks on mutating /api/* routes across production and development modes', async () => {
    expect(() => createCsrfMiddleware({ publicOrigin: 'not-a-url' })).toThrow();

    const prodApp = new Hono();
    prodApp.use(
      '*',
      createCsrfMiddleware({
        publicOrigin: 'https://xilvoraink.ideasfreshly.store',
        nodeEnv: 'production',
      }),
    );
    prodApp.get('/api/v1/items', (c) => ok(c, { ok: true }));
    prodApp.post('/api/v1/items', (c) => ok(c, { created: true }, 201));
    prodApp.post('/non-api', (c) => ok(c, { ok: true }));

    // Safe GET with cross-origin Origin is allowed
    const safeGet = await prodApp.request('/api/v1/items', {
      headers: { Origin: 'https://evil.example' },
    });
    expect(safeGet.status).toBe(200);

    // Matching Origin allowed
    const validPost = await prodApp.request('/api/v1/items', {
      method: 'POST',
      headers: { Origin: 'https://xilvoraink.ideasfreshly.store' },
    });
    expect(validPost.status).toBe(201);

    // Cross-origin rejected with 403 CSRF_ORIGIN_MISMATCH
    const evilPost = await prodApp.request('/api/v1/items', {
      method: 'POST',
      headers: { Origin: 'https://attacker.example' },
    });
    expect(evilPost.status).toBe(403);
    expect(((await evilPost.json()) as ApiErrorEnvelope).error.code).toBe(
      'CSRF_ORIGIN_MISMATCH',
    );

    // Origin: null rejected
    const nullOriginPost = await prodApp.request('/api/v1/items', {
      method: 'POST',
      headers: { Origin: 'null' },
    });
    expect(nullOriginPost.status).toBe(403);

    // Sec-Fetch-Site: cross-site rejected even without Origin
    const crossSiteFetch = await prodApp.request('/api/v1/items', {
      method: 'POST',
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    expect(crossSiteFetch.status).toBe(403);

    // Production cookie-authenticated POST without Origin is rejected
    const cookieNoOrigin = await prodApp.request('/api/v1/items', {
      method: 'POST',
      headers: { Cookie: 'xilvora_session=abc123' },
    });
    expect(cookieNoOrigin.status).toBe(403);

    // Development mode allows localhost Vite dev origin
    const devApp = new Hono();
    devApp.use(
      '*',
      createCsrfMiddleware({
        publicOrigin: 'https://xilvoraink.ideasfreshly.store',
        nodeEnv: 'development',
        port: 8799,
      }),
    );
    devApp.post('/api/v1/items', (c) => ok(c, { created: true }, 201));

    const viteOriginRes = await devApp.request('/api/v1/items', {
      method: 'POST',
      headers: { Origin: 'http://localhost:5173' },
    });
    expect(viteOriginRes.status).toBe(201);
  });
});
