import { randomUUID } from 'node:crypto';
import type { Account, Quote, SessionState } from '@xilvoraink/contracts';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { runMigrateCli } from '../src/cli/migrate';
import { createDbClient, type Sql } from '../src/db/client';
import { startServer, type RunningServer } from '../src/index';
import { createLogger } from '../src/log';
import { createDemoRepository } from '../src/repositories/demoRepository';
import { startTestDatabase, type TestDatabase } from './support/testDatabase';

const SITE = 'http://127.0.0.1:8787';
const logger = createLogger({ stdout: { write: () => {} }, stderr: { write: () => {} } });

describe('demo mode', () => {
  let live: TestDatabase;
  let demo: Sql;
  let server: RunningServer;
  let envSource: Record<string, string>;
  let cookie = '';

  const call = async <T>(method: string, route: string, body?: unknown, accountId?: string) => {
    const origin = `http://127.0.0.1:${String(server.port)}`;
    const response = await fetch(`${origin}/api/v1${route}`, {
      method,
      headers: {
        origin: SITE,
        cookie,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(accountId ? { 'x-account-id': accountId } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const set = response.headers.getSetCookie().map((line) => line.split(';')[0]).join('; ');
    if (set) cookie = set;
    const json = (await response.json()) as { data: T; error?: { code: string } };
    return { status: response.status, headers: response.headers, ...json };
  };
  const enter = async (role: string) =>
    (await call<{ account: Account }>('POST', '/auth/demo', { role })).data.account;

  beforeAll(async () => {
    live = await startTestDatabase();
    envSource = {
      NODE_ENV: 'test',
      SITE_MODE: 'live',
      DATABASE_URL: live.url,
      SESSION_SECRET: 'a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0',
      PUBLIC_ORIGIN: SITE,
      UPLOADS_DIR: 'coverage/demo-uploads',
    };
    expect(await runMigrateCli({ envSource, logger })).toBe(0);
    const demoEnv = { ...envSource, SITE_MODE: 'demo' };
    // The second run finds the database that the first one made.
    expect(await runMigrateCli({ envSource: demoEnv, logger })).toBe(0);
    expect(await runMigrateCli({ envSource: demoEnv, logger })).toBe(0);
    server = await startServer({ envSource: demoEnv, logger, portOverride: 0 });
    demo = createDbClient(`${live.url}_demo`, { max: 2 });
    await vi.waitFor(async () => {
      expect((await demo`SELECT 1 FROM newsletter_subscribers`).length).toBe(2);
    }, 10_000);
  });
  afterAll(async () => {
    await server?.close();
    await demo?.end({ timeout: 5 });
    await live?.stop();
  });

  it('says that it is a demo, keeps sign-up closed and stays out of search engines', async () => {
    const answer = await call<SessionState>('GET', '/auth/session');
    expect(answer.data).toMatchObject({ demo: true, registrationOpen: false, turnstileSiteKey: null, account: null });
    expect(answer.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('lets one visitor order as a customer and handle the order as staff', async () => {
    const customer = await enter('customer');
    expect(customer).toMatchObject({ staffAccess: false, roles: [] });
    expect((await call('GET', '/staff/inbox')).status).toBe(403);

    const [book] = (await call<{ slug: string; formats: { format: string }[] }[]>('GET', '/books')).data;
    const items = [{ bookSlug: book!.slug, format: book!.formats[0]!.format, quantity: 1 }];
    const { totalCents } = (await call<Quote>('POST', '/cart/quote', { items, promoCode: '' })).data;
    const placed = await call<{ number: string }>(
      'POST',
      '/orders',
      {
        idempotencyKey: randomUUID(),
        items,
        promoCode: '',
        expectedTotalCents: totalCents,
        paymentPreference: 'card',
        address: { name: 'Demo Person', email: customer.email, institution: '', street: '1 Road', city: 'Pune', country: 'India', postalCode: '' },
      },
      customer.id,
    );
    expect(placed.status).toBe(201);

    const staff = await enter('staff');
    expect(staff).toMatchObject({ id: customer.id, staffAccess: true, roles: ['editor'] });
    const orders = (await call<{ number: string }[]>('GET', '/staff/orders')).data;
    // Their own order next to the two samples.
    expect(orders).toHaveLength(3);
    expect(orders.map((order) => order.number)).toContain(placed.data.number);
    expect((await call('POST', `/staff/orders/${placed.data.number}/cancel`, {})).status).toBe(200);

    expect(await enter('customer')).toMatchObject({ id: customer.id, staffAccess: false });
    expect((await call('GET', '/staff/orders')).status).toBe(403);
    expect((await call<{ status: string }>('GET', `/orders/${placed.data.number}`)).data.status).toBe('cancelled');
  });

  it('gives every visitor a separate account', async () => {
    cookie = '';
    const first = await enter('customer');
    cookie = '';
    expect((await enter('customer')).id).not.toBe(first.id);
    expect((await call('POST', '/auth/demo', { role: 'admin' })).status).toBe(400);
  });

  it('stops one address from making endless accounts, but not from changing sides', async () => {
    cookie = '';
    await enter('customer');
    const mine = cookie;
    let refused = 0;
    for (let i = 0; i < 50; i += 1) {
      cookie = '';
      if ((await call('POST', '/auth/demo', { role: 'customer' })).status === 429) refused += 1;
    }
    expect(refused).toBeGreaterThan(0);
    expect(await demo`SELECT 1 FROM users WHERE email LIKE 'visitor-%'`).toHaveLength(50);
    cookie = mine;
    expect((await enter('staff')).staffAccess).toBe(true);
  });

  it('never touches the live database', async () => {
    const [row] = await live.sql`SELECT (SELECT count(*)::int FROM users) AS users,
      (SELECT count(*)::int FROM orders) AS orders, (SELECT count(*)::int FROM books) AS books`;
    expect(row).toEqual({ users: 0, orders: 0, books: 0 });
  });

  it('is cleaned every night, and only the demo database can be', async () => {
    const repository = createDemoRepository(demo);
    expect(await repository.isResetDue()).toBe(false);
    await demo`UPDATE audit_log SET created_at = now() - interval '25 hours' WHERE action = 'demo.reset'`;
    expect(await repository.isResetDue()).toBe(true);
    await repository.clear();
    expect(await repository.countUsers()).toBe(0);
    // Still due until the samples are back and the reset is marked as done.
    expect(await repository.isResetDue()).toBe(true);
    await repository.markReset();
    expect(await repository.isResetDue()).toBe(false);
    expect((await demo`SELECT 1 FROM promo_codes`).length).toBe(2);
    expect((await demo`SELECT 1 FROM books`).length).toBeGreaterThan(0);

    await live.sql`INSERT INTO users (email, name, password_hash) VALUES ('real@example.com', 'Real', 'x')`;
    await expect(createDemoRepository(live.sql).clear()).rejects.toThrow('not the demo database');
    expect((await live.sql`SELECT 1 FROM users`).length).toBe(1);
  });

  it('does not exist in live mode', async () => {
    const liveServer = await startServer({ envSource, logger, portOverride: 0 });
    try {
      const origin = `http://127.0.0.1:${String(liveServer.port)}`;
      const session = await fetch(`${origin}/api/v1/auth/session`);
      expect(session.headers.get('x-robots-tag')).toBeNull();
      expect(((await session.json()) as { data: SessionState }).data.demo).toBe(false);
      const response = await fetch(`${origin}/api/v1/auth/demo`, {
        method: 'POST',
        headers: { origin: SITE, 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'staff' }),
      });
      expect(response.status).toBe(404);
    } finally {
      await liveServer.close();
    }
  });
});
