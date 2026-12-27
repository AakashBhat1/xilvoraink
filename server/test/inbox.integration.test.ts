import { randomUUID } from 'node:crypto';
import type { Inquiry, Subscriber } from '@xilvoraink/contracts';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { seedDemoCatalogue } from '../src/repositories/catalogueSeedRepository';
import { DEMO_CATALOGUE } from '../src/seed/catalogueSeedData';
import { createLogger } from '../src/log';
import { createEmailOutboxRepository } from '../src/repositories/emailOutboxRepository';
import { createTurnstileCheck } from '../src/services/humanCheck';
import { startAccountsHarness, type AccountsHarness, type TestBrowser } from './support/accountsHarness';

const silent = createLogger({ stdout: { write: () => {} }, stderr: { write: () => {} } });

const contact = (changes: Record<string, unknown> = {}) => ({
  idempotencyKey: randomUUID(),
  name: 'Ada Reader',
  email: 'ada@example.com',
  affiliation: 'University',
  topic: 'General Inquiry',
  subject: 'A question',
  message: 'Please tell me more about <b>your</b> journals.',
  ...changes,
});

describe('forms and the staff inbox', () => {
  let h: AccountsHarness;
  let staff: TestBrowser;
  beforeAll(async () => {
    h = await startAccountsHarness({ staffEmail: 'desk@publisher.example' });
    await seedDemoCatalogue(h.database.sql, DEMO_CATALOGUE);
    staff = await h.signUpStaff('editor@example.com');
  });
  afterAll(async () => {
    await h?.stop();
  });
  const mailTo = (email: string) => h.outbox.filter((message) => message.to === email);
  const resetLimits = () => h.database.sql`DELETE FROM auth_throttles`;

  describe('messages', () => {
    it('are saved with a reference, answered by email and shown to staff', async () => {
      const answer = await h.browser().post('/contact', contact());
      expect(answer.status).toBe(201);
      const reference = answer.data.reference as string;
      expect(reference).toMatch(/^XLV-INQ-\d{4}-\d{6}$/);
      const [mail] = mailTo('ada@example.com');
      expect(mail?.text).toContain(reference);
      // Nothing the sender typed: the address could belong to someone else.
      expect(mail?.text).not.toMatch(/Ada|journals/);
      expect(mailTo('desk@publisher.example').at(-1)?.subject).toBe(`New message: ${reference}`);

      const [item] = (await staff.get('/staff/inquiries?kind=contact')).data as unknown as Inquiry[];
      expect(item).toMatchObject({ reference, organisation: 'University', message: contact().message, handledAt: null });
      expect((await staff.call('PUT', `/staff/inquiries/${item!.id}/handled`, { handled: true })).status).toBe(200);
      expect((await staff.get('/staff/inquiries?kind=contact')).data).toEqual([]);
      expect((await staff.get('/staff/inquiries?kind=contact&state=handled')).data).toHaveLength(1);
      expect((await staff.call('PUT', `/staff/inquiries/${item!.id}/handled`, { handled: false })).status).toBe(200);
      expect((await staff.get(`/staff/inquiries?kind=contact&q=${reference}`)).data).toHaveLength(1);
      expect((await staff.call('PUT', `/staff/inquiries/${randomUUID()}/handled`, { handled: true })).status).toBe(404);
      const audited = await h.database.sql`SELECT action FROM audit_log WHERE entity_id = ${item!.id} ORDER BY id`;
      expect(audited.map((row) => row.action)).toEqual(['inquiry.handled', 'inquiry.reopened']);
    });

    it('from libraries are kept apart', async () => {
      const answer = await h.browser().post('/library-inquiries', {
        idempotencyKey: randomUUID(),
        name: 'Lee Librarian',
        email: 'lee@example.com',
        institution: 'City Library',
        package: 'Subject Collections',
      });
      expect(answer.data.reference).toMatch(/^XLV-LIB-/);
      const items = (await staff.get('/staff/inquiries?kind=library')).data as unknown as Inquiry[];
      expect(items.map((item) => [item.organisation, item.topic])).toEqual([['City Library', 'Subject Collections']]);
      expect((await staff.get('/staff/inbox')).data).toMatchObject({ library: 1 });
    });

    it('are saved once when sent several times, and a key cannot be reused', async () => {
      const body = contact({ email: 'twice@example.com' });
      const answers = await Promise.all(Array.from({ length: 10 }, () => h.browser().post('/contact', body)));
      expect(new Set(answers.map((a) => a.data.reference)).size).toBe(1);
      expect(mailTo('twice@example.com')).toHaveLength(1);
      const other = await h.browser().post('/contact', { ...body, message: 'Something else entirely, still long.' });
      expect([other.status, other.error?.code]).toEqual([409, 'IDEMPOTENCY_KEY_REUSED']);
    });

    it('are always saved, but one address gets at most three emails an hour', async () => {
      const email = 'flooded@example.com';
      for (let index = 0; index < 5; index += 1) {
        expect((await h.browser().post('/contact', contact({ email }))).status).toBe(201);
      }
      expect(mailTo(email)).toHaveLength(3);
      expect((await staff.get(`/staff/inquiries?kind=contact&q=${email}`)).data).toHaveLength(5);
    });

    it('are refused when incomplete, too long or carrying unknown fields', async () => {
      const bad = [
        { email: 'nope' },
        { message: 'too short' },
        { message: 'x'.repeat(5001) },
        { topic: 'Other' },
        { name: 'Nu\0ll' },
        { handledAt: 'now' },
        { idempotencyKey: '1' },
      ];
      for (const change of bad) {
        const answer = await h.browser('198.51.100.7').post('/contact', contact(change));
        expect(answer.error?.code, JSON.stringify(change).slice(0, 60)).toBe('VALIDATION_ERROR');
      }
    });

    it('are limited per network', async () => {
      const visitor = h.browser();
      const statuses: number[] = [];
      for (let index = 0; index < 21; index += 1) statuses.push((await visitor.post('/contact', {})).status);
      expect(statuses.at(19)).toBe(400);
      expect(statuses.at(20)).toBe(429);
    });
  });

  describe('newsletter', () => {
    const subscribe = (email: string, subjectSlug: string | null = null) =>
      h.browser().post('/newsletter', { email, subjectSlug });
    const subscribers = async (q: string) =>
      (await staff.get(`/staff/subscribers?q=${q}`)).data as unknown as Subscriber[];

    it('starts only after the emailed link, and stops with one link', async () => {
      await resetLimits();
      const email = 'news@example.com';
      expect((await subscribe(email, 'physics')).status).toBe(202);
      expect(await subscribers(email)).toEqual([]);
      const token = h.linkToken(email);
      expect((await h.browser().post('/newsletter/confirm', { token })).status).toBe(200);
      expect(await subscribers(email)).toMatchObject([{ email, subject: 'Physics' }]);
      expect((await h.browser().post('/newsletter/confirm', { token })).error?.code).toBe('INVALID_LINK');

      const unsubscribe = h.linkToken(email);
      expect(unsubscribe).not.toBe(token);
      for (let index = 0; index < 2; index += 1) {
        expect((await h.browser().post('/newsletter/unsubscribe', { token: unsubscribe })).status).toBe(200);
      }
      expect(await subscribers(email)).toEqual([]);
    });

    it('answers the same for a subscribed address, and changes nothing without its owner', async () => {
      await resetLimits();
      const email = 'member@example.com';
      const first = await subscribe(email);
      await h.browser().post('/newsletter/confirm', { token: h.linkToken(email) });
      const welcome = h.linkToken(email);
      const second = await subscribe(email, 'physics');
      expect([second.status, second.data]).toEqual([first.status, first.data]);
      expect(await subscribers(email)).toMatchObject([{ subject: null }]);

      await h.browser().post('/newsletter/confirm', { token: h.linkToken(email) });
      expect(await subscribers(email)).toMatchObject([{ subject: 'Physics' }]);
      // The unsubscribe link sent earlier must keep working.
      await h.browser().post('/newsletter/unsubscribe', { token: welcome });
      expect(await subscribers(email)).toEqual([]);
    });

    it('cannot be used to flood an address', async () => {
      await resetLimits();
      for (let index = 0; index < 5; index += 1) expect((await subscribe('target@example.com')).status).toBe(202);
      const sent = mailTo('target@example.com').length;
      for (let index = 0; index < 3; index += 1) await subscribe(`target+${String(index)}@example.com`);
      expect(sent).toBeLessThanOrEqual(3);
      expect(h.outbox.filter((message) => message.to.startsWith('target+'))).toEqual([]);
      // The last link still works.
      expect((await h.browser().post('/newsletter/confirm', { token: h.linkToken('target@example.com') })).status).toBe(200);
    });

    it('names the discipline in the email, and an older link cannot undo a newer choice', async () => {
      await resetLimits();
      const email = 'choices@example.com';
      await subscribe(email);
      const older = h.linkToken(email);
      await subscribe(email, 'physics');
      expect(mailTo(email).at(-1)?.text).toContain('Discipline: Physics');
      await h.browser().post('/newsletter/confirm', { token: h.linkToken(email) });
      expect((await h.browser().post('/newsletter/confirm', { token: older })).error?.code).toBe('INVALID_LINK');
      expect(await subscribers(email)).toMatchObject([{ subject: 'Physics' }]);
    });

    it('refuses one busy network without closing the form for others', async () => {
      await resetLimits();
      const statuses: number[] = [];
      for (let index = 0; index < 22; index += 1) {
        const visitor = h.browser(`2001:db8:1:2::${(index + 1).toString(16)}`);
        statuses.push((await visitor.post('/newsletter', { email: `n${String(index)}@example.com` })).status);
      }
      expect(statuses).toEqual([...Array<number>(20).fill(202), 429, 429]);
      expect((await subscribe('elsewhere@example.com')).status).toBe(202);
    });

    it('refuses an unknown discipline', async () => {
      expect((await subscribe('a@example.com', 'alchemy')).error?.fields).toHaveProperty('subjectSlug');
    });

    it('lets staff remove someone, along with links that would add them again', async () => {
      await resetLimits();
      const email = 'leaving@example.com';
      await subscribe(email);
      await h.browser().post('/newsletter/confirm', { token: h.linkToken(email) });
      await subscribe(email);
      const spare = h.linkToken(email);
      const [subscriber] = await subscribers(email);
      expect((await staff.call('DELETE', `/staff/subscribers/${subscriber!.id}`)).status).toBe(200);
      expect((await staff.call('DELETE', `/staff/subscribers/${subscriber!.id}`)).status).toBe(404);
      expect((await h.browser().post('/newsletter/confirm', { token: spare })).status).toBe(400);
    });

    it('survives confirming and unsubscribing at the same moment', async () => {
      const email = 'race@example.com';
      for (let round = 0; round < 15; round += 1) {
        await resetLimits();
        await subscribe(email);
        await h.browser().post('/newsletter/confirm', { token: h.linkToken(email) });
        const unsubscribe = h.linkToken(email);
        await subscribe(email, 'physics');
        const answers = await Promise.all([
          h.browser().post('/newsletter/confirm', { token: h.linkToken(email) }),
          h.browser().post('/newsletter/unsubscribe', { token: unsubscribe }),
        ]);
        expect(answers.map((a) => a.status)).not.toContain(500);
        await h.database.sql`DELETE FROM newsletter_subscribers WHERE email = ${email}`;
      }
    });
  });

  it('keeps everyone else out', async () => {
    const reader = await h.signUp('reader@example.com');
    for (const [method, route] of [
      ['GET', '/staff/inquiries?kind=contact'],
      ['GET', '/staff/subscribers'],
      ['PUT', `/staff/inquiries/${randomUUID()}/handled`],
      ['DELETE', `/staff/subscribers/${randomUUID()}`],
    ] as const) {
      expect((await h.browser().call(method, route)).status, route).toBe(401);
      expect((await reader.call(method, route)).status, route).toBe(403);
    }
  });
});

describe('without an email service', () => {
  let h: AccountsHarness;
  beforeAll(async () => {
    h = await startAccountsHarness({ emailSender: undefined });
  });
  afterAll(async () => {
    await h?.stop();
  });

  it('says so, and keeps messages however long it takes, but drops expired account links', async () => {
    expect((await h.browser().get('/auth/session')).data).toMatchObject({ emailDelayed: true, turnstileSiteKey: null });
    await h.browser().post('/contact', contact());
    await h.browser().post('/auth/register', { name: 'New Person', email: 'n@example.com', password: 'long enough 1' });
    await h.database.sql`UPDATE email_outbox SET created_at = created_at - interval '90 days',
      expires_at = expires_at - interval '90 days'`;
    await h.accounts.email.run();
    const rows = await h.database.sql`SELECT template_key AS kind, status FROM email_outbox ORDER BY kind`;
    expect(rows.map((row) => [row.kind, row.status])).toEqual([
      ['inquiry_received', 'pending'],
      ['verify_email', 'failed'],
    ]);
  });

  it('does not pile up emails for one address', async () => {
    const { sql } = h.database;
    for (let hour = 0; hour < 4; hour += 1) {
      await sql`DELETE FROM auth_throttles`;
      for (let index = 0; index < 2; index += 1) {
        await h.browser().post('/contact', contact({ email: 'victim@example.com' }));
        await h.browser().post('/newsletter', { email: 'victim@example.com' });
      }
    }
    const rows = await sql`SELECT template_key AS kind, count(*)::int AS count FROM email_outbox
      WHERE recipient_email = 'victim@example.com' GROUP BY 1 ORDER BY 1`;
    expect(rows.map((row) => [row.kind, row.count])).toEqual([['inquiry_received', 3], ['newsletter_confirm', 1]]);
    expect((await sql`SELECT 1 FROM newsletter_requests WHERE email = 'victim@example.com'`).length).toBe(1);
  });

  it('forgets finished emails, and the requests that belong to them, after 30 days', async () => {
    const { sql } = h.database;
    await sql`UPDATE email_outbox SET status = 'sent', sent_at = now(), updated_at = now() - interval '31 days'
      WHERE template_key = 'newsletter_confirm'`;
    await h.accounts.email.removeFinished();
    expect((await sql`SELECT 1 FROM newsletter_requests`).length).toBe(0);
    expect((await sql`SELECT 1 FROM email_outbox WHERE status = 'pending'`).length).toBeGreaterThan(0);
  });

  it('sends a backlog little by little, links that expire and orders first', async () => {
    const { sql } = h.database;
    const outbox = createEmailOutboxRepository(sql);
    await sql`DELETE FROM email_outbox`;
    const add = (kind: string, lifetimeSeconds: number | null) =>
      outbox.add({ kind, recipient: 'x@example.com', subject: 's', sealed: 'x', lifetimeSeconds });
    for (const kind of ['staff_notice', 'order_placed']) await add(kind, null);
    await add('verify_email', 3600);
    const kinds = async (limit: number, perHour: number) =>
      (await outbox.claimDue(limit, 0, perHour)).map((entry) => entry.kind).sort();
    expect(await kinds(2, 1)).toEqual(['order_placed', 'verify_email']);
    expect(await kinds(5, 1)).toEqual(['order_placed', 'staff_notice', 'verify_email']);
    // Once the hour is used up, only messages that cannot wait still leave.
    await outbox.markSent(await add('newsletter_welcome', null));
    expect(await kinds(5, 1)).toEqual(['order_placed', 'verify_email']);
  });
});

describe('with Turnstile', () => {
  const answering = (body: unknown) => vi.fn<typeof fetch>(async () => Response.json(body));
  const check = (fetchImpl: typeof fetch) => createTurnstileCheck('secret', silent, fetchImpl);

  it('asks Cloudflare, and accepts only a passed check', async () => {
    const passed = answering({ success: true });
    await check(passed)('token', '203.0.113.1');
    expect(JSON.parse(String(passed.mock.calls[0]?.[1]?.body))).toEqual({
      secret: 'secret',
      response: 'token',
      remoteip: '203.0.113.1',
    });
    const refused = answering({ success: false, 'error-codes': ['timeout-or-duplicate'] });
    await expect(check(refused)('token', 'x')).rejects.toMatchObject({ code: 'HUMAN_CHECK_FAILED' });
    await expect(check(passed)(undefined, 'x')).rejects.toMatchObject({ code: 'HUMAN_CHECK_FAILED' });
  });

  it('lets nobody through when it cannot be asked', async () => {
    const broken: (typeof fetch)[] = [
      answering({ success: false, 'error-codes': ['invalid-input-secret'] }),
      answering('nonsense'),
      vi.fn<typeof fetch>(async () => Promise.reject(new TypeError('down'))),
    ];
    for (const fetchImpl of broken) {
      await expect(check(fetchImpl)('token', 'x')).rejects.toMatchObject({ status: 503 });
    }
  });

  it('is required on every public form, but not to repeat a saved message', async () => {
    const h = await startAccountsHarness({
      turnstile: { siteKey: 'site-key', check: check(vi.fn<typeof fetch>(async (_url, init) =>
        Response.json({ success: String(init?.body).includes('good') }))) },
    });
    try {
      expect((await h.browser().get('/auth/session')).data.turnstileSiteKey).toBe('site-key');
      expect((await h.browser().post('/newsletter', { email: 'a@example.com' })).error?.code).toBe('HUMAN_CHECK_FAILED');
      expect((await h.browser().post('/contact', contact())).error?.code).toBe('HUMAN_CHECK_FAILED');
      const body = contact({ turnstileToken: 'good' });
      // A copy sent at the same moment gets the same answer, although a token works only once.
      const [first, copy] = await Promise.all([
        h.browser().post('/contact', body),
        h.browser().post('/contact', { ...body, turnstileToken: 'used' }),
      ]);
      expect(first.status).toBe(201);
      expect(copy.data).toEqual(first.data);
      const repeated = await h.browser().post('/contact', { ...body, turnstileToken: 'used' });
      expect(repeated.data).toEqual(first.data);
    } finally {
      await h.stop();
    }
  });
});
