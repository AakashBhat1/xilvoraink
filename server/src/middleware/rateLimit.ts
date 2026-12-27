import type { Context, MiddlewareHandler } from 'hono';
import { clientNetwork } from '../http/clientNetwork';
import { fail } from '../http/envelope';

interface NodeEnvBindings {
  incoming?: {
    socket?: {
      remoteAddress?: string;
    };
  };
}

export function resolveClientIp(c: Context): string {
  const cfIp = c.req.header('cf-connecting-ip')?.trim();
  if (cfIp && cfIp.length > 0) {
    return cfIp;
  }

  const envBindings = c.env as NodeEnvBindings | undefined;
  const socketIp = envBindings?.incoming?.socket?.remoteAddress?.trim();
  if (socketIp && socketIp.length > 0) {
    return socketIp;
  }

  return '127.0.0.1';
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  keyPrefix?: string;
  keyGenerator?: (c: Context) => string;
  now?: () => number;
  cleanupIntervalMs?: number;
  maxBuckets?: number;
}

export interface RateLimiterHandle {
  middleware: MiddlewareHandler;
  getActiveBucketCount(): number;
  sweepExpired(nowMs?: number): number;
}

export function createRateLimiter(
  options: RateLimitOptions,
): RateLimiterHandle {
  const {
    limit,
    windowMs,
    keyPrefix = 'global',
    keyGenerator = (c) => clientNetwork(resolveClientIp(c)),
    now = Date.now,
    cleanupIntervalMs = Math.max(windowMs, 30_000),
    maxBuckets = 10_000,
  } = options;

  if (limit < 1 || !Number.isInteger(limit)) {
    throw new RangeError('Rate limit "limit" must be a positive integer.');
  }
  if (windowMs < 1) {
    throw new RangeError('Rate limit "windowMs" must be >= 1 ms.');
  }

  const buckets = new Map<string, RateBucket>();
  let lastSweepAt = now();

  const sweepExpired = (nowMs: number = now()): number => {
    let removed = 0;
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= nowMs) {
        buckets.delete(bucketKey);
        removed += 1;
      }
    }
    lastSweepAt = nowMs;
    return removed;
  };

  const middleware: MiddlewareHandler = async (c, next) => {
    const nowMs = now();

    if (
      nowMs - lastSweepAt >= cleanupIntervalMs ||
      buckets.size >= maxBuckets
    ) {
      sweepExpired(nowMs);
      if (buckets.size >= maxBuckets) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
    }

    const bucketKey = `${keyPrefix}:${keyGenerator(c)}`;
    let bucket = buckets.get(bucketKey);

    if (!bucket || bucket.resetAt <= nowMs) {
      bucket = {
        count: 0,
        resetAt: nowMs + windowMs,
      };
      buckets.set(bucketKey, bucket);
    }

    const resetEpochSeconds = Math.ceil(bucket.resetAt / 1000);
    c.header('X-RateLimit-Limit', String(limit));
    c.header('X-RateLimit-Reset', String(resetEpochSeconds));

    if (bucket.count >= limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((bucket.resetAt - nowMs) / 1000),
      );
      c.header('X-RateLimit-Remaining', '0');
      c.header('Retry-After', String(retryAfterSeconds));
      return fail(
        c,
        429,
        'RATE_LIMITED',
        'Too many requests. Please try again later.',
      );
    }

    bucket.count += 1;
    const remaining = Math.max(0, limit - bucket.count);
    c.header('X-RateLimit-Remaining', String(remaining));

    await next();
    return undefined;
  };

  return {
    middleware,
    getActiveBucketCount: () => buckets.size,
    sweepExpired,
  };
}
