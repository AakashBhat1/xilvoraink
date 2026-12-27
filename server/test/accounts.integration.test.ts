import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ORIGIN,
  PASSWORD,
  startAccountsHarness,
  type AccountsHarness,
} from './support/accountsHarness';

const SESSION_COOKIE = '__Host-xilvora_session';

describe('accounts and sessions', () => {
  let h: AccountsHarness;
  beforeAll(async () => {
    h = await startAccountsHarness();
  });
  afterAll(async () => {
    await h?.stop();
  });

  const accountIn = async (browser: ReturnType<AccountsHarness['browser']>) =>
    (await browser.get('/auth/session')).data.account as { id: string; email: string } | null;

  describe('registration', () => {
    it('creates the account only after the emailed link and the password are both given', async () => {
      const visitor = h.browser();
      const answer = await visitor.post('/auth/register', {
        name: 'Ada Reader',
        email: '  Ada@Example.COM ',
        password: PASSWORD,
      });
      expect(answer.status).toBe(202);
      expect((await visitor.signIn('ada@example.com')).error?.code).toBe('INVALID_CREDENTIALS');

      const token = h.linkToken('ada@example.com');
      const wrong = await visitor.post('/auth/verify-email', { token, password: 'not the password' });
      expect(wrong.status).toBe(403);
      expect(await accountIn(visitor)).toBeNull();

      expect((await visitor.post('/auth/verify-email', { token, password: PASSWORD })).status).toBe(201);
      expect(await accountIn(visitor)).toMatchObject({ email: 'ada@example.com' });
      const again = await visitor.post('/auth/verify-email', { token, password: PASSWORD });
      expect(again.error?.code).toBe('INVALID_LINK');
    });

    it('answers the same for a taken address and tells only its owner', async () => {
      await h.signUp('owner@example.com');
      const body = { name: 'Someone Else', password: 'another password', institution: '' };
      const taken = await h.browser().post('/auth/register', { ...body, email: 'OWNER@example.com' });
      const fresh = await h.browser().post('/auth/register', { ...body, email: 'new@example.com' });
      expect({ status: taken.status, data: taken.data }).toEqual({ status: fresh.status, data: fresh.data });
      expect(h.outbox.findLast((m) => m.to === 'owner@example.com')?.subject).toMatch(/already have/);
      expect((await h.browser().signIn('owner@example.com', 'another password')).status).toBe(401);
    });

    it('creates one account when two registrations are confirmed together', async () => {
      const email = 'twice@example.com';
      const visitors = [h.browser(), h.browser()];
      const tokens: string[] = [];
      for (const visitor of visitors) {
        await visitor.post('/auth/register', { name: 'Twice', email, password: PASSWORD });
        tokens.push(h.linkToken(email));
      }
      const answers = await Promise.all(
        visitors.map((visitor, index) =>
          visitor.post('/auth/verify-email', { token: tokens[index], password: PASSWORD }),
        ),
      );
      expect(answers.map((a) => a.status).sort()).toEqual([201, 400]);
      const [row] = await h.database.sql`SELECT count(*)::int AS n FROM users WHERE email = ${email}`;
      expect(row?.n).toBe(1);
    });

    it('does not repeat a stranger-supplied name in the email', async () => {
      await h.browser().post('/auth/register', {
        name: 'Win money at evil.example',
        email: 'target@example.com',
        password: PASSWORD,
      });
      expect(h.outbox.findLast((m) => m.to === 'target@example.com')?.text).not.toContain('evil');
    });

    it('stops emailing an address after three messages in an hour', async () => {
      const email = 'flooded@example.com';
      for (let index = 0; index < 5; index += 1) {
        const answer = await h.browser().post('/auth/register', { name: 'Flood', email, password: PASSWORD });
        expect(answer.status).toBe(202);
      }
      expect(h.outbox.filter((m) => m.to === email)).toHaveLength(3);
    });

    it('rejects weak passwords, unknown fields and null characters', async () => {
      const base = { name: 'Valid Name', email: 'v@example.com', password: PASSWORD };
      for (const body of [
        { ...base, password: 'short' },
        { ...base, role: 'admin' },
        { ...base, name: 'Nu\0ll' },
        { ...base, email: 'nope' },
      ]) {
        expect((await h.browser().post('/auth/register', body)).status).toBe(400);
      }
    });
  });

  describe('sign-in', () => {
    it('sets a host-only, script-proof cookie and a new token every time', async () => {
      const visitor = await h.signUp('cookie@example.com');
      const first = visitor.cookies.get(SESSION_COOKIE);
      const answer = await visitor.signIn('Cookie@Example.com', PASSWORD, true);
      const header = answer.headers.getSetCookie().find((line) => line.startsWith(`${SESSION_COOKIE}=`));
      expect(header).toMatch(/Max-Age=2592000/);
      for (const part of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) expect(header).toContain(part);
      expect(header).not.toMatch(/Domain/i);
      expect(visitor.cookies.get(SESSION_COOKIE)).not.toBe(first);

      const old = h.browser();
      old.cookies.set(SESSION_COOKIE, first ?? '');
      expect((await old.get('/me/saved')).status).toBe(401);
    });

    it('uses a cookie that ends with the browser when "remember me" is off', async () => {
      await h.signUp('forget@example.com');
      const answer = await h.browser().signIn('forget@example.com');
      const header = answer.headers.getSetCookie().find((line) => line.startsWith(`${SESSION_COOKIE}=`));
      expect(header).not.toMatch(/Max-Age|Expires/i);
    });

    it('gives one answer for a wrong password and an unknown address', async () => {
      await h.signUp('known@example.com');
      const wrong = await h.browser().signIn('known@example.com', 'wrong password');
      const unknown = await h.browser().signIn('nobody@example.com', 'wrong password');
      expect(wrong.status).toBe(401);
      expect({ ...unknown.error }).toEqual({ ...wrong.error });
    });

    it('stops a guesser after ten tries without locking the owner out', async () => {
      const email = 'guessed@example.com';
      await h.signUp(email);
      const stranger = h.browser();
      const statuses: number[] = [];
      for (let index = 0; index < 11; index += 1) {
        statuses.push((await stranger.signIn(email, `guess number ${String(index)}`)).status);
      }
      expect(statuses).toEqual([...Array<number>(10).fill(401), 429]);
      expect((await h.browser().signIn(email)).status).toBe(200);
      for (let index = 0; index < 4; index += 1) {
        await stranger.post('/auth/register', { name: 'Stranger', email, password: PASSWORD });
      }
      const before = h.outbox.length;
      await h.browser().post('/auth/forgot-password', { email });
      expect(h.outbox.slice(before).map((m) => m.subject)).toEqual(['Reset your Xilvora Ink password']);
    });

    it('limits guesses from everywhere together, until the owner resets the password', async () => {
      const email = 'spread@example.com';
      await h.signUp(email);
      await h.database.sql`UPDATE auth_throttles SET attempts = 100
        WHERE window_ends_at < now() + interval '16 minutes'`;
      expect((await h.browser().signIn(email)).status).toBe(200);
      await h.browser().signIn(email, 'wrong password');
      await h.database.sql`UPDATE auth_throttles SET attempts = 100
        WHERE window_ends_at < now() + interval '16 minutes'`;
      expect((await h.browser().signIn(email)).status).toBe(429);
      const visitor = h.browser();
      await visitor.post('/auth/forgot-password', { email });
      await visitor.post('/auth/reset-password', { token: h.linkToken(email), password: 'a new password 1' });
      expect((await visitor.signIn(email, 'a new password 1')).status).toBe(200);
    });

    it('treats one IPv6 connection as one visitor', async () => {
      const statuses: number[] = [];
      for (let index = 0; index < 22; index += 1) {
        const visitor = h.browser(`2001:db8:1:2:${index.toString(16)}::1`);
        const answer = await visitor.post('/auth/forgot-password', { email: `v6-${String(index)}@example.com` });
        statuses.push(answer.status);
      }
      expect(statuses).toEqual([...Array<number>(20).fill(202), 429, 429]);
      expect((await h.browser('2001:db8:1:3::1').post('/auth/forgot-password', { email: 'v6@example.com' })).status).toBe(202);
    });

    it.each([
      ['a password reset', 'race-reset@example.com', (sql: AccountsHarness['database']['sql']) => sql`password_hash = 'changed'`],
      ['turning two-factor on', 'race-mfa@example.com', (sql: AccountsHarness['database']['sql']) => sql`two_factor_secret = ''::bytea, two_factor_enabled_at = now()`],
    ])('does not survive %s that happens at the same moment', async (_name, email, change) => {
      await h.signUp(email);
      const { sql } = h.database;
      const visitor = h.browser();
      let answer: Promise<{ status: number }> | undefined;
      await sql.begin(async (tx) => {
        await tx`UPDATE users SET ${change(sql)} WHERE email = ${email}`;
        await tx`DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = ${email})`;
        // The sign-in still sees the old password here and has to wait for this change to finish.
        answer = visitor.signIn(email);
        await new Promise((resolve) => setTimeout(resolve, 600));
      });
      expect((await answer)?.status).toBe(401);
      const [left] = await sql`SELECT count(*)::int AS n FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.email = ${email}`;
      expect(left?.n).toBe(0);
    });

    it('stops sending when the hourly budget for everyone is used up', async () => {
      const { sql } = h.database;
      const before = await sql`SELECT key FROM auth_throttles`;
      await h.browser().post('/auth/register', { name: 'Budget', email: 'budget-1@example.com', password: PASSWORD });
      expect(before.length).toBeGreaterThan(0);
      await sql`UPDATE auth_throttles SET attempts = 60 WHERE attempts > 10`;
      const answer = await h.browser().post('/auth/register', { name: 'Budget', email: 'budget-2@example.com', password: PASSWORD });
      expect(answer.error?.code).toBe('BUSY');
      await sql`DELETE FROM auth_throttles`;
    });

    it('ends the session on the server when signing out', async () => {
      const visitor = await h.signUp('leaving@example.com');
      const token = visitor.cookies.get(SESSION_COOKIE) ?? '';
      expect((await visitor.post('/auth/sign-out')).status).toBe(200);
      expect(visitor.cookies.has(SESSION_COOKIE)).toBe(false);
      const replay = h.browser();
      replay.cookies.set(SESSION_COOKIE, token);
      expect((await replay.get('/me/saved')).status).toBe(401);
    });

    it.each(['idle_expires_at', 'absolute_expires_at'])('refuses a session past %s', async (column) => {
      const visitor = await h.signUp(`${column.replaceAll('_', '-')}@example.com`);
      const user = await accountIn(visitor);
      const { sql } = h.database;
      await sql`UPDATE sessions SET ${sql(column)} = now() - interval '1 second' WHERE user_id = ${user?.id ?? ''}`;
      expect((await visitor.get('/me/saved')).error?.code).toBe('SIGN_IN_REQUIRED');
      expect(await accountIn(visitor)).toBeNull();
    });

    it('refuses state changes from other sites, including sibling subdomains', async () => {
      const visitor = await h.signUp('csrf@example.com');
      for (const origin of ['https://evil.example', 'https://other.xilvoraink.example', 'null']) {
        expect((await visitor.call('DELETE', '/me/saved', undefined, { origin })).status).toBe(403);
      }
    });
  });

  describe('passwords', () => {
    it('resets with a single-use link and signs every device out', async () => {
      const laptop = await h.signUp('reset@example.com');
      const phone = h.browser();
      await phone.signIn('reset@example.com');

      expect((await h.browser().post('/auth/forgot-password', { email: 'reset@example.com' })).status).toBe(202);
      const token = h.linkToken('reset@example.com');
      const visitor = h.browser();
      const next = 'a brand new password';
      expect((await visitor.post('/auth/reset-password', { token, password: next })).status).toBe(200);
      expect((await visitor.post('/auth/reset-password', { token, password: next })).error?.code).toBe('INVALID_LINK');
      expect((await laptop.get('/me/saved')).status).toBe(401);
      expect((await phone.get('/me/saved')).status).toBe(401);
      expect((await visitor.signIn('reset@example.com')).status).toBe(401);
      expect((await visitor.signIn('reset@example.com', next)).status).toBe(200);
    });

    it('answers the same for an unknown address and sends nothing', async () => {
      const before = h.outbox.length;
      const answer = await h.browser().post('/auth/forgot-password', { email: 'ghost@example.com' });
      expect(answer.status).toBe(202);
      expect(h.outbox).toHaveLength(before);
    });

    it('refuses an expired reset link', async () => {
      await h.signUp('late@example.com');
      await h.browser().post('/auth/forgot-password', { email: 'late@example.com' });
      await h.database.sql`UPDATE password_reset_tokens SET expires_at = now() - interval '1 second'`;
      const answer = await h.browser().post('/auth/reset-password', {
        token: h.linkToken('late@example.com'),
        password: 'whatever it takes',
      });
      expect(answer.error?.code).toBe('INVALID_LINK');
    });

    it('changing it needs the current one, keeps this device and ends the others', async () => {
      const laptop = await h.signUp('change@example.com');
      const phone = h.browser();
      await phone.signIn('change@example.com');
      const wrong = await laptop.post('/me/password', { currentPassword: 'nope nope', newPassword: 'something new 1' });
      expect(wrong.status).toBe(403);
      const right = await laptop.post('/me/password', { currentPassword: PASSWORD, newPassword: 'something new 1' });
      expect(right.status).toBe(200);
      expect((await laptop.get('/me/saved')).status).toBe(200);
      expect((await phone.get('/me/saved')).status).toBe(401);
    });
  });

  describe('separation between people', () => {
    it('lets nobody see or end another person’s sessions', async () => {
      const a = await h.signUp('person-a@example.com');
      const b = await h.signUp('person-b@example.com');
      const [sessionOfA] = (await a.get('/me/sessions')).data as unknown as { id: string }[];
      expect((await b.call('DELETE', `/me/sessions/${sessionOfA?.id ?? ''}`)).status).toBe(404);
      expect((await a.get('/me/saved')).status).toBe(200);
      const own = (await b.get('/me/sessions')).data as unknown as { id: string }[];
      expect(own.map((s) => s.id)).not.toContain(sessionOfA?.id);
    });

    it('lets a person end one other device or all of them', async () => {
      const laptop = await h.signUp('devices@example.com');
      const phone = h.browser();
      const tablet = h.browser();
      await phone.signIn('devices@example.com');
      await tablet.signIn('devices@example.com');
      const list = (await phone.get('/me/sessions')).data as unknown as { id: string; current: boolean }[];
      expect(list).toHaveLength(3);
      const phoneId = list.find((s) => s.current)?.id ?? '';
      expect((await laptop.call('DELETE', `/me/sessions/${phoneId}`)).status).toBe(200);
      expect((await phone.get('/me/saved')).status).toBe(401);
      await laptop.call('DELETE', '/me/sessions');
      expect((await tablet.get('/me/saved')).status).toBe(401);
      expect((await laptop.get('/me/saved')).status).toBe(200);
    });

    it('rejects a write from a tab that still shows someone else', async () => {
      const a = await h.signUp('tab-a@example.com');
      const idOfA = (await accountIn(a))?.id ?? '';
      const shared = await h.signUp('tab-b@example.com');
      const stale = await shared.call('DELETE', '/me/history', undefined, { 'x-account-id': idOfA });
      expect(stale.error?.code).toBe('ACCOUNT_CHANGED');
    });

    it('does not let a profile update change role, email or owner', async () => {
      const visitor = await h.signUp('profile@example.com');
      const profile = { name: 'New Name', institution: 'Lab', orcid: '0000-0002-1825-0097', occupation: 'Editor' };
      for (const extra of [{ role: 'admin' }, { roles: ['admin'] }, { email: 'x@example.com' }, { userId: 'x' }]) {
        expect((await visitor.call('PUT', '/me/profile', { ...profile, ...extra })).status).toBe(400);
      }
      expect((await visitor.call('PUT', '/me/profile', profile)).status).toBe(200);
      expect(await accountIn(visitor)).toMatchObject({ name: 'New Name', occupation: 'Editor', roles: [], staffAccess: false });
    });
  });

  describe('exposure', () => {
    it('never stores or logs passwords or tokens in readable form', async () => {
      const visitor = await h.signUp('private@example.com');
      await visitor.post('/auth/forgot-password', { email: 'private@example.com' });
      const secrets = [PASSWORD, h.linkToken('private@example.com'), visitor.cookies.get(SESSION_COOKIE) ?? 'missing'];
      const dump = await Promise.all(
        ['users', 'sessions', 'password_reset_tokens', 'pending_registrations', 'email_outbox', 'auth_throttles', 'audit_log'].map(
          (table) => h.database.sql`SELECT t::text AS row FROM ${h.database.sql(table)} t`,
        ),
      );
      const stored = dump.flat().map((r) => String(r.row)).join('\n');
      const logged = h.logs.join('\n');
      for (const secret of secrets) {
        const hex = Buffer.from(secret).toString('hex');
        expect(stored).not.toContain(secret);
        expect(stored).not.toContain(hex);
        expect(logged).not.toContain(secret);
      }
    });

    it('marks every account answer as private and requires sign-in on every personal route', async () => {
      const visitor = await h.signUp('cache@example.com');
      for (const route of ['/auth/session', '/me/saved', '/me/history', '/me/sessions']) {
        expect((await visitor.get(route)).headers.get('cache-control')).toBe('private, no-store');
      }
      // Every registered API route is public by name here, or must refuse a visitor.
      const open = new Set([
        'GET /api/v1/auth/session',
        'POST /api/v1/auth/register',
        'POST /api/v1/auth/verify-email',
        'POST /api/v1/auth/sign-in',
        'POST /api/v1/auth/two-factor',
        'POST /api/v1/auth/sign-out',
        'POST /api/v1/auth/forgot-password',
        'POST /api/v1/auth/reset-password',
        'POST /api/v1/cart/quote',
        'POST /api/v1/contact',
        'POST /api/v1/library-inquiries',
        'POST /api/v1/newsletter',
        'POST /api/v1/newsletter/confirm',
        'POST /api/v1/newsletter/unsubscribe',
        'GET /api/v1/health',
        'GET /api/v1/ready',
      ]);
      const routes = new Set(
        h.app.routes.filter((r) => r.method !== 'ALL' && r.path.startsWith('/api/')).map((r) => `${r.method} ${r.path}`),
      );
      const closed = [...routes].filter((route) => !open.has(route));
      expect(closed.length).toBeGreaterThan(15);
      for (const route of closed) {
        const [method = '', routePath = ''] = route.split(' ');
        const answer = await h.browser().call(method, routePath.replace('/api/v1', '').replace(/:\w+/g, 'x'), method === 'GET' ? undefined : {});
        expect(answer.status, route).toBe(401);
      }
    });

    it('sends plain http visitors to https and leaves internal checks alone', async () => {
      const redirect = await h.app.request(`http://xilvoraink.example/account?tab=1`, {
        headers: { 'x-forwarded-proto': 'http' },
      });
      expect(redirect.status).toBe(308);
      expect(redirect.headers.get('location')).toBe(`${ORIGIN}/account?tab=1`);
      const internal = await h.app.request('http://127.0.0.1:8787/api/v1/auth/session');
      expect(internal.status).toBe(200);
    });
  });
});
