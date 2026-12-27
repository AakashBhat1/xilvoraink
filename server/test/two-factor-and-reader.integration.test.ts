import { TOTP, Secret } from 'otpauth';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runMailCli } from '../src/cli/mail';
import { runStaffCli } from '../src/cli/staff';
import { createLogger } from '../src/log';
import {
  PASSWORD,
  startAccountsHarness,
  type AccountsHarness,
  type TestBrowser,
} from './support/accountsHarness';

const STEP_MS = 30_000;

describe('two-factor, staff access and reader data', () => {
  let h: AccountsHarness;
  let envSource: Record<string, string>;
  const cliLogs: string[] = [];
  const sink = { write: (chunk: string) => void cliLogs.push(chunk) };
  const logger = createLogger({ stdout: sink, stderr: sink });

  beforeAll(async () => {
    h = await startAccountsHarness();
    envSource = {
      NODE_ENV: 'test',
      DATABASE_URL: h.database.url,
      SESSION_SECRET: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f099887766',
    };
  });
  afterAll(async () => {
    await h?.stop();
  });

  const codeFor = (secret: string, stepOffset = 0): string =>
    new TOTP({ secret: Secret.fromBase32(secret) }).generate({ timestamp: h.clock.now + stepOffset * STEP_MS });

  const enable = async (browser: TestBrowser): Promise<{ secret: string; recoveryCodes: string[] }> => {
    const setup = await browser.post('/me/two-factor/setup', { password: PASSWORD });
    expect(setup.status).toBe(200);
    const secret = setup.data.secret as string;
    const confirmed = await browser.post('/me/two-factor/confirm', { code: codeFor(secret) });
    expect(confirmed.status).toBe(200);
    return { secret, recoveryCodes: confirmed.data.recoveryCodes as string[] };
  };

  describe('two-factor sign-in', () => {
    it('is asked for after the password and gives no access before it', async () => {
      const owner = await h.signUp('mfa@example.com');
      const other = h.browser();
      await other.signIn('mfa@example.com');
      const { secret } = await enable(owner);
      expect((await owner.get('/me/saved')).status).toBe(200);
      expect((await other.get('/me/saved')).status).toBe(401);

      const visitor = h.browser();
      expect((await visitor.signIn('mfa@example.com')).data).toEqual({ status: 'two_factor_required' });
      expect((await visitor.get('/me/saved')).status).toBe(401);
      h.clock.now += STEP_MS;
      expect((await visitor.post('/auth/two-factor', { code: codeFor(secret) })).status).toBe(200);
      expect((await visitor.get('/me/saved')).status).toBe(200);
    });

    it('accepts each code once, never an older one, and only one of two at the same time', async () => {
      const { secret } = await enable(await h.signUp('replay@example.com'));
      h.clock.now += 2 * STEP_MS;
      const code = codeFor(secret);
      const pair = [h.browser(), h.browser()];
      for (const browser of pair) await browser.signIn('replay@example.com');
      const answers = await Promise.all(pair.map((b) => b.post('/auth/two-factor', { code })));
      expect(answers.map((a) => a.status).sort()).toEqual([200, 403]);

      const late = h.browser();
      await late.signIn('replay@example.com');
      expect((await late.post('/auth/two-factor', { code })).error?.code).toBe('WRONG_CODE');
      expect((await late.post('/auth/two-factor', { code: codeFor(secret, -1) })).error?.code).toBe('WRONG_CODE');
      expect((await late.post('/auth/two-factor', { code: codeFor(secret, 1) })).status).toBe(200);
    });

    it('stops after five wrong codes, also for a new sign-in from another address', async () => {
      await enable(await h.signUp('brute@example.com'));
      const visitor = h.browser();
      await visitor.signIn('brute@example.com');
      const statuses: number[] = [];
      for (let index = 0; index < 6; index += 1) {
        statuses.push((await visitor.post('/auth/two-factor', { code: `00000${String(index)}` })).status);
      }
      expect(statuses).toEqual([403, 403, 403, 403, 403, 429]);
      const second = h.browser();
      await second.signIn('brute@example.com');
      expect((await second.post('/auth/two-factor', { code: '000009' })).status).toBe(429);
      const warnings = h.outbox.filter((m) => m.to === 'brute@example.com' && /may know your/.test(m.subject));
      expect(warnings).toHaveLength(1);
      const [audited] = await h.database.sql`
        SELECT count(*) FILTER (WHERE action = 'two_factor.wrong_code')::int AS wrong,
          count(*) FILTER (WHERE action = 'two_factor.locked')::int AS locked
        FROM audit_log WHERE entity_id = (SELECT id::text FROM users WHERE email = 'brute@example.com')`;
      expect(audited).toEqual({ wrong: 5, locked: 1 });
    });

    it('accepts a recovery code once', async () => {
      const { recoveryCodes } = await enable(await h.signUp('lostphone@example.com'));
      expect(new Set(recoveryCodes).size).toBe(10);
      const code = recoveryCodes[0] ?? '';
      const spaced = `${code.slice(0, 4).toLowerCase()}-${code.slice(4)}`;
      const first = h.browser();
      await first.signIn('lostphone@example.com');
      expect((await first.post('/auth/two-factor', { code: spaced })).status).toBe(200);
      const second = h.browser();
      await second.signIn('lostphone@example.com');
      expect((await second.post('/auth/two-factor', { code })).status).toBe(403);
    });

    it('needs the password to set up and both proofs to turn off', async () => {
      const owner = await h.signUp('toggle@example.com');
      expect((await owner.post('/me/two-factor/setup', { password: 'wrong one' })).status).toBe(403);
      const { secret } = await enable(owner);
      expect((await owner.post('/me/two-factor/setup', { password: PASSWORD })).status).toBe(409);
      h.clock.now += STEP_MS;
      const wrong = await owner.post('/me/two-factor/disable', { password: 'wrong one', code: codeFor(secret) });
      expect(wrong.status).toBe(403);
      const off = await owner.post('/me/two-factor/disable', { password: PASSWORD, code: codeFor(secret) });
      expect(off.data).toMatchObject({ twoFactorEnabled: false });
      expect((await h.browser().signIn('toggle@example.com')).data.status).toBe('signed_in');
    });

    it('refuses an expired second step', async () => {
      const { secret } = await enable(await h.signUp('slow@example.com'));
      const visitor = h.browser();
      await visitor.signIn('slow@example.com');
      await h.database.sql`UPDATE sign_in_challenges SET expires_at = now() - interval '1 second'`;
      h.clock.now += STEP_MS;
      expect((await visitor.post('/auth/two-factor', { code: codeFor(secret) })).error?.code).toBe('SIGN_IN_EXPIRED');
    });
  });

  describe('staff area', () => {
    it('opens only for a staff role with two-factor, and closes when the role is removed', async () => {
      const email = 'editor@example.com';
      const person = await h.signUp(email);
      expect((await person.get('/staff/access')).error?.code).toBe('STAFF_ONLY');

      expect(await runStaffCli(['grant', '--email', 'Editor@Example.com', '--role', 'editor'], { envSource, logger })).toBe(0);
      expect((await person.get('/staff/access')).status).toBe(401);
      await person.signIn(email, PASSWORD, true);
      expect((await person.get('/staff/access')).error?.code).toBe('TWO_FACTOR_REQUIRED');
      const [limits] = await h.database.sql<{ hours: number }[]>`
        SELECT round(extract(epoch FROM s.absolute_expires_at - s.created_at) / 3600)::int AS hours
        FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.email = ${email}`;
      expect(limits?.hours).toBe(12);

      await enable(person);
      expect((await person.get('/staff/access')).data).toEqual({ roles: ['editor'] });
      expect(await runStaffCli(['revoke', '--email', email, '--role', 'editor'], { envSource, logger })).toBe(0);
      expect((await person.get('/staff/access')).status).toBe(401);
    });

    it('creates the first admin without a password anyone knows', async () => {
      const args = ['grant', '--email', 'boss@example.com', '--role', 'admin'];
      expect(await runStaffCli(args, { envSource, logger })).toBe(1);
      expect(await runStaffCli([...args, '--name', 'First Admin'], { envSource, logger })).toBe(0);
      const visitor = h.browser();
      await visitor.post('/auth/forgot-password', { email: 'boss@example.com' });
      const token = h.linkToken('boss@example.com');
      await visitor.post('/auth/reset-password', { token, password: 'admin password 1' });
      await visitor.signIn('boss@example.com', 'admin password 1');
      expect(((await visitor.get('/auth/session')).data.account as { roles: string[] }).roles).toEqual(['admin']);
    });

    it('restores access after a lost phone, and prints password links only to the screen', async () => {
      const email = 'nophone@example.com';
      const person = await h.signUp(email);
      await enable(person);
      expect(await runStaffCli(['reset-two-factor', '--email', email], { envSource, logger })).toBe(0);
      expect((await person.get('/me/saved')).status).toBe(401);
      expect((await h.browser().signIn(email)).data.status).toBe('signed_in');

      const printed: string[] = [];
      const print = (text: string): void => void printed.push(text);
      expect(await runStaffCli(['password-link', '--email', email], { envSource, logger, print })).toBe(0);
      const token = printed.join('').match(/#token=([\w-]+)/)?.[1] ?? '';
      expect(cliLogs.join('')).not.toContain(token);
      expect((await h.browser().post('/auth/reset-password', { token, password: 'chosen again 1' })).status).toBe(200);
      expect((await h.browser().signIn(email, 'chosen again 1')).status).toBe(200);
    });

    it('rejects a bad command', async () => {
      expect(await runStaffCli(['promote', '--email', 'a@example.com'], { envSource, logger })).toBe(1);
      expect(await runStaffCli(['grant', '--email', 'a@example.com', '--role', 'king'], { envSource, logger })).toBe(1);
    });
  });

  describe('saved items and history', () => {
    const article = (slug: string) => ({
      entityType: 'article',
      slug,
      title: `Title ${slug}`,
      url: `/articles/${slug}`,
      authorsLabel: 'A. Author',
      year: 2026,
      sampleDoi: '10.0000/x',
    });
    const viewed = (slug: string) => ({ entityType: 'article', slug, title: `Title ${slug}`, url: `/articles/${slug}`, subtitle: 'Journal' });
    const slugs = async (browser: TestBrowser, route: string): Promise<string[]> =>
      ((await browser.get(route)).data as unknown as { slug: string }[]).map((item) => item.slug);

    it('keeps each person’s library apart and follows them to another device', async () => {
      const a = await h.signUp('reader-a@example.com');
      const b = await h.signUp('reader-b@example.com');
      expect((await a.post('/me/saved', article('one'))).status).toBe(201);
      await a.post('/me/saved', article('one'));
      await a.post('/me/saved', article('two'));
      expect(await slugs(b, '/me/saved')).toEqual([]);
      await b.call('DELETE', '/me/saved/article/one');
      await b.call('DELETE', '/me/saved');
      const phone = h.browser();
      await phone.signIn('reader-a@example.com');
      expect(await slugs(phone, '/me/saved')).toEqual(['two', 'one']);
      await phone.call('DELETE', '/me/saved/article/one');
      expect(await slugs(a, '/me/saved')).toEqual(['two']);
    });

    it('refuses links that leave the site', async () => {
      const a = await h.signUp('links@example.com');
      for (const url of ['javascript:alert(1)', '//evil.example', 'https://evil.example', '/\\evil.example']) {
        expect((await a.post('/me/saved', { ...article('bad'), url })).status, url).toBe(400);
      }
    });

    it('keeps the 15 latest views, newest first, without repeats', async () => {
      const a = await h.signUp('history@example.com');
      for (let index = 0; index < 17; index += 1) await a.post('/me/history', viewed(`item-${String(index)}`));
      await a.post('/me/history', viewed('item-5'));
      const list = await slugs(a, '/me/history');
      expect(list).toHaveLength(15);
      expect(list.slice(0, 2)).toEqual(['item-5', 'item-16']);
      await a.call('DELETE', '/me/history');
      expect(await slugs(a, '/me/history')).toEqual([]);
    });

    it('adds one browser’s guest items once, to one account', async () => {
      const a = await h.signUp('guest-a@example.com');
      const b = await h.signUp('guest-b@example.com');
      await a.post('/me/saved', article('mine'));
      const guest = {
        guestId: '0192f0c1-2b3c-7d4e-8f90-a1b2c3d4e5f6',
        savedItems: [article('mine'), article('guest'), article('guest')],
        history: [viewed('seen-1'), viewed('seen-2')],
      };
      expect((await a.post('/me/guest-import', guest)).data).toEqual({ imported: true });
      expect((await a.post('/me/guest-import', guest)).data).toEqual({ imported: false });
      expect((await b.post('/me/guest-import', guest)).data).toEqual({ imported: false });
      expect((await slugs(a, '/me/saved')).sort()).toEqual(['guest', 'mine']);
      expect(await slugs(a, '/me/history')).toEqual(['seen-1', 'seen-2']);
      expect(await slugs(b, '/me/saved')).toEqual([]);
    });
  });

  it('refuses guest items that do not fit, and lets the person try again', async () => {
    const a = await h.signUp('fullshelf@example.com');
    const items = (from: number, count: number) =>
      Array.from({ length: count }, (_, index) => ({
        entityType: 'article', slug: `bulk-${String(from + index)}`, title: 'T', url: '/articles/t', authorsLabel: '', year: 2026, sampleDoi: '',
      }));
    const first = { guestId: '0192f0c1-2b3c-7d4e-8f90-a1b2c3d4e501', savedItems: items(0, 499), history: [] };
    expect((await a.post('/me/guest-import', first)).status).toBe(200);
    const second = { guestId: '0192f0c1-2b3c-7d4e-8f90-a1b2c3d4e502', savedItems: items(498, 3), history: [] };
    expect((await a.post('/me/guest-import', second)).error?.code).toBe('LIBRARY_FULL');
    await a.call('DELETE', '/me/saved/article/bulk-0');
    expect((await a.post('/me/guest-import', second)).data).toEqual({ imported: true });
    expect((await a.post('/me/saved', items(900, 1)[0])).error?.code).toBe('LIBRARY_FULL');
  });

  it('prints waiting emails for a server without an email provider', async () => {
    await h.accounts.email.enqueue('verify_email', { to: 'w@example.com', subject: 'Waiting', text: 'Body', html: '' });
    const printed: string[] = [];
    expect(await runMailCli({ envSource, logger, print: (text) => void printed.push(text) })).toBe(0);
    expect(printed.join('')).toContain('To: w@example.com\nSubject: Waiting');
  });

  it('removes expired records', async () => {
    const stop = h.accounts.startJobs();
    await h.database.sql`UPDATE auth_throttles SET window_ends_at = now() - interval '1 second'`;
    await stop();
    const again = h.accounts.startJobs();
    await expect
      .poll(async () => (await h.database.sql`SELECT count(*)::int AS n FROM auth_throttles`)[0]?.n)
      .toBe(0);
    await again();
  });
});
