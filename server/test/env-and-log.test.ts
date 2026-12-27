import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadEnv, resolveWebDistDir } from '../src/env';
import { createLogger, REDACTED_VALUE, redactSensitive } from '../src/log';

const VALID_SECRET = 'a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0';
const VALID_DB_URL = 'postgres://xilvoraink:supersecret@127.0.0.1:5432/xilvoraink';

describe('loadEnv & resolveWebDistDir', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('turns email and Turnstile off and uses its own database in demo mode', () => {
    const source = {
      DATABASE_URL: `${VALID_DB_URL}?sslmode=disable`,
      SESSION_SECRET: VALID_SECRET,
      EMAIL_MODE: 'resend',
      RESEND_API_KEY: 'key',
      TURNSTILE_MODE: 'enforce',
      TURNSTILE_SECRET_KEY: 'key',
      TURNSTILE_SITE_KEY: 'key',
      STAFF_NOTIFY_EMAIL: 'desk@example.com',
    };
    expect(loadEnv({ ...source, SITE_MODE: '' })).toMatchObject({
      SITE_MODE: 'live',
      DATABASE_URL: source.DATABASE_URL,
      TURNSTILE_MODE: 'enforce',
    });
    expect(loadEnv({ ...source, SITE_MODE: 'demo' })).toMatchObject({
      DATABASE_URL: 'postgres://xilvoraink:supersecret@127.0.0.1:5432/xilvoraink_demo?sslmode=disable',
      EMAIL_MODE: 'outbox_sink',
      TURNSTILE_MODE: 'bypass_test',
      STAFF_NOTIFY_EMAIL: undefined,
    });
    const other = `${VALID_DB_URL}?dbname=xilvoraink&database=xilvoraink`;
    expect(loadEnv({ ...source, SITE_MODE: 'demo', DATABASE_URL: other }).DATABASE_URL).toBe(
      `${VALID_DB_URL}_demo`,
    );
    expect(() => loadEnv({ ...source, SITE_MODE: 'demmo' })).toThrow('SITE_MODE');
  });

  it('loads valid minimal configuration with safe defaults', () => {
    const env = loadEnv({
      DATABASE_URL: VALID_DB_URL,
      SESSION_SECRET: VALID_SECRET,
      RESEND_API_KEY: '',
      TURNSTILE_SECRET_KEY: '   ',
      PORT: '',
    });

    expect(env.NODE_ENV).toBe('development');
    expect(env.HOST).toBe('127.0.0.1');
    expect(env.PORT).toBe(8787);
    expect(env.PUBLIC_ORIGIN).toBe('https://xilvoraink.ideasfreshly.store');
    expect(env.UPLOADS_DIR).toBe('./data/uploads');
    expect(env.EMAIL_MODE).toBe('outbox_sink');
    expect(env.EMAIL_FROM).toBe('noreply@xilvoraink.ideasfreshly.store');
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.TURNSTILE_MODE).toBe('bypass_test');
    expect(env.TURNSTILE_SECRET_KEY).toBeUndefined();
  });

  it('normalizes trailing slashes on PUBLIC_ORIGIN and coerces PORT', () => {
    const env = loadEnv({
      NODE_ENV: 'production',
      HOST: '0.0.0.0',
      PORT: '9090',
      DATABASE_URL: 'postgresql://user:pass@db:5432/xilvoraink',
      PUBLIC_ORIGIN: 'https://xilvoraink.ideasfreshly.store///',
      SESSION_SECRET: VALID_SECRET,
    });

    expect(env.NODE_ENV).toBe('production');
    expect(env.PORT).toBe(9090);
    expect(env.PUBLIC_ORIGIN).toBe('https://xilvoraink.ideasfreshly.store');
  });

  it('rejects non-postgres DATABASE_URL and placeholder or short SESSION_SECRET', () => {
    expect(() =>
      loadEnv({
        DATABASE_URL: 'mysql://localhost:3306/db',
        SESSION_SECRET: 'change-me-please-0000000000000000000000',
      }),
    ).toThrow(/DATABASE_URL[\s\S]*SESSION_SECRET/);

    expect(() =>
      loadEnv({
        DATABASE_URL: VALID_DB_URL,
        SESSION_SECRET: 'too-short',
      }),
    ).toThrow(/SESSION_SECRET/);
  });

  it('requires RESEND_API_KEY when EMAIL_MODE=resend', () => {
    expect(() =>
      loadEnv({
        DATABASE_URL: VALID_DB_URL,
        SESSION_SECRET: VALID_SECRET,
        EMAIL_MODE: 'resend',
        RESEND_API_KEY: '',
      }),
    ).toThrow(/RESEND_API_KEY/);

    const validResendEnv = loadEnv({
      DATABASE_URL: VALID_DB_URL,
      SESSION_SECRET: VALID_SECRET,
      EMAIL_MODE: 'resend',
      RESEND_API_KEY: 're_live_1234567890',
      EMAIL_FROM: 'editorial@xilvoraink.ideasfreshly.store',
    });
    expect(validResendEnv.EMAIL_MODE).toBe('resend');
    expect(validResendEnv.RESEND_API_KEY).toBe('re_live_1234567890');
  });

  it('requires both Turnstile keys when TURNSTILE_MODE=enforce', () => {
    expect(() =>
      loadEnv({
        DATABASE_URL: VALID_DB_URL,
        SESSION_SECRET: VALID_SECRET,
        TURNSTILE_MODE: 'enforce',
      }),
    ).toThrow(/TURNSTILE_SECRET_KEY.*TURNSTILE_SITE_KEY/);

    const validTurnstileEnv = loadEnv({
      DATABASE_URL: VALID_DB_URL,
      SESSION_SECRET: VALID_SECRET,
      TURNSTILE_MODE: 'enforce',
      TURNSTILE_SECRET_KEY: '0x4AAAAAAABBBBBBBBBBBBBB',
      TURNSTILE_SITE_KEY: '0x4AAAAAAACCCCCCCC',
    });
    expect(validTurnstileEnv.TURNSTILE_MODE).toBe('enforce');
  });

  it('resolves WEB_DIST_DIR explicitly or discovers ./public in cwd', () => {
    const tempRoot = mkdtempSync(path.join(tmpdir(), 'xilvora-env-'));
    tempDirs.push(tempRoot);

    expect(resolveWebDistDir('./custom-dist', tempRoot)).toBe(
      path.resolve(tempRoot, './custom-dist'),
    );

    const publicDir = path.join(tempRoot, 'public');
    mkdirSync(publicDir, { recursive: true });
    expect(resolveWebDistDir(undefined, tempRoot)).toBe(publicDir);
  });
});

describe('structured JSON logger & sensitive field redaction', () => {
  it('recursively redacts secret keys across nested objects, arrays, and Error instances', () => {
    const circular: Record<string, unknown> = { safe: 'ok' };
    circular.self = circular;

    const causeError = Object.assign(new Error('upstream auth failed'), {
      apiKey: 'rk_secret_999',
    });
    const topError = new Error('provider failed', { cause: causeError });

    const redacted = redactSensitive({
      requestId: 'req-42',
      userPassword: 'plaintext-password',
      session_secret: 'raw-secret',
      csrfToken: 'tok-123',
      headers: {
        Authorization: 'Bearer eyJhbGciOi...',
        Cookie: 'session=xyz',
        'x-api-key': 'key-123',
        accept: 'application/json',
      },
      items: [{ refresh_token: 'rt_1', count: 12n, at: new Date('2026-01-01T00:00:00.000Z') }],
      error: topError,
      circular,
    }) as Record<string, unknown>;

    expect(redacted.requestId).toBe('req-42');
    expect(redacted.userPassword).toBe(REDACTED_VALUE);
    expect(redacted.session_secret).toBe(REDACTED_VALUE);
    expect(redacted.csrfToken).toBe(REDACTED_VALUE);

    const headers = redacted.headers as Record<string, unknown>;
    expect(headers.Authorization).toBe(REDACTED_VALUE);
    expect(headers.Cookie).toBe(REDACTED_VALUE);
    expect(headers['x-api-key']).toBe(REDACTED_VALUE);
    expect(headers.accept).toBe('application/json');

    const firstItem = (redacted.items as Array<Record<string, unknown>>)[0];
    expect(firstItem.refresh_token).toBe(REDACTED_VALUE);
    expect(firstItem.count).toBe('12');
    expect(firstItem.at).toBe('2026-01-01T00:00:00.000Z');

    const serializedErr = redacted.error as Record<string, unknown>;
    expect(serializedErr.message).toBe('provider failed');
    const serializedCause = serializedErr.cause as Record<string, unknown>;
    expect(serializedCause.apiKey).toBe(REDACTED_VALUE);

    const serializedCircular = redacted.circular as Record<string, unknown>;
    expect(serializedCircular.self).toBe('[Circular]');
  });

  it('writes single-line JSON entries to stdout and stderr with fixed schema keys', () => {
    const stdoutLines: string[] = [];
    const stderrLines: string[] = [];

    const logger = createLogger({
      stdout: { write: (chunk) => void stdoutLines.push(chunk) },
      stderr: { write: (chunk) => void stderrLines.push(chunk) },
      now: () => new Date('2026-05-01T12:00:00.000Z'),
    });

    logger.debug('debug event');
    logger.info('user login', {
      requestId: 'req-abc',
      email: 'author@university.edu',
      passwordHash: 'argon2id$secret',
    });
    logger.warn('rate limit approaching', { requestId: 'req-def' });
    logger.error('db failure', { api_key: 'hidden-key' });

    expect(stdoutLines).toHaveLength(2);
    expect(stderrLines).toHaveLength(2);

    const infoJson = JSON.parse(stdoutLines[1]) as Record<string, unknown>;
    expect(infoJson).toEqual({
      time: '2026-05-01T12:00:00.000Z',
      level: 'info',
      message: 'user login',
      requestId: 'req-abc',
      email: 'author@university.edu',
      passwordHash: '[REDACTED]',
    });

    const debugJson = JSON.parse(stdoutLines[0]) as Record<string, unknown>;
    expect(debugJson.requestId).toBeNull();

    const errJson = JSON.parse(stderrLines[1]) as Record<string, unknown>;
    expect(errJson.level).toBe('error');
    expect(errJson.api_key).toBe('[REDACTED]');
  });
});
