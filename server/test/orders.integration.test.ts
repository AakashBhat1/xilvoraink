import { randomUUID } from 'node:crypto';
import type { InboxCounts, Order, OrderSummary, Quote, StaffOrder } from '@xilvoraink/contracts';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { seedDemoCatalogue } from '../src/repositories/catalogueSeedRepository';
import { DEMO_CATALOGUE } from '../src/seed/catalogueSeedData';
import { startAccountsHarness, type AccountsHarness, type ApiAnswer, type TestBrowser } from './support/accountsHarness';

const [PRICED, SECOND] = DEMO_CATALOGUE.books;
const FREE = DEMO_CATALOGUE.books.find((book) => book.formats.some((f) => f.samplePriceUsd === 0));
const NOTICE = 'desk@publisher.example';

describe('orders', () => {
  let h: AccountsHarness;
  beforeAll(async () => {
    h = await startAccountsHarness({ staffEmail: NOTICE });
    await seedDemoCatalogue(h.database.sql, DEMO_CATALOGUE);
    await h.database.sql`UPDATE book_formats SET price_usd = 19.99
      WHERE book_slug = ${PRICED!.slug} AND format = 'Hardcover'`;
  });
  afterAll(async () => {
    await h?.stop();
  });

  const hardcover = (quantity = 1) => ({ bookSlug: PRICED!.slug, format: 'Hardcover', quantity });
  const address = {
    name: 'Ada Reader',
    email: 'ada.work@example.com',
    institution: 'University',
    street: '1 Library Road',
    city: 'Pune',
    country: 'India',
    postalCode: '411001',
  };
  const orderFor = (total: number, changes: Record<string, unknown> = {}) => ({
    idempotencyKey: randomUUID(),
    items: [hardcover()],
    promoCode: '',
    expectedTotalCents: total,
    paymentPreference: 'purchase_order',
    address,
    ...changes,
  });
  const accountId = async (browser: TestBrowser): Promise<string> =>
    ((await browser.get('/auth/session')).data.account as { id: string }).id;
  const place = async (browser: TestBrowser, body: unknown): Promise<ApiAnswer> =>
    browser.call('POST', '/orders', body, { 'x-account-id': await accountId(browser) });
  const countOrders = async (): Promise<number> =>
    (await h.database.sql<{ n: number }[]>`SELECT count(*)::int AS n FROM orders`)[0]!.n;

  describe('prices', () => {
    const quote = async (body: unknown): Promise<Quote> =>
      (await h.browser().post('/cart/quote', body)).data as unknown as Quote;

    it('come from the database, in whole cents, for anyone', async () => {
      expect(await quote({ items: [hardcover(3)], promoCode: ' scholar15 ' })).toMatchObject({
        currency: 'USD',
        subtotalCents: 5997,
        discountCents: 900,
        totalCents: 5097,
        promo: { code: 'SCHOLAR15', percentOff: 15 },
        promoRejected: false,
        unavailable: [],
        lines: [{ title: PRICED!.title, unitPriceCents: 1999, lineTotalCents: 5997 }],
      });
      expect(await quote({ items: [hardcover()], promoCode: 'LIBRARY20' })).toMatchObject({ discountCents: 400 });
    });

    it('ignore unknown, expired and stopped codes, and say so', async () => {
      await h.database.sql`INSERT INTO promo_codes (code, percent_off, description, active, ends_at) VALUES
        ('ENDED', 50, 'x', true, now() - interval '1 second'), ('STOPPED', 50, 'x', false, NULL)`;
      for (const promoCode of ['BOGUS', 'ENDED', 'STOPPED', "' OR 1=1 --"]) {
        expect(await quote({ items: [hardcover()], promoCode }), promoCode).toMatchObject({
          promo: null,
          promoRejected: true,
          discountCents: 0,
        });
      }
    });

    it('leave out books that are unknown or not published', async () => {
      await h.database.sql`UPDATE books SET status = 'draft' WHERE slug = ${SECOND!.slug}`;
      const missing = { bookSlug: 'no-such-book', format: 'Hardcover', quantity: 1 };
      const draft = { bookSlug: SECOND!.slug, format: SECOND!.formats[0]!.format, quantity: 1 };
      const result = await quote({ items: [hardcover(), missing, draft] });
      expect(result.totalCents).toBe(1999);
      expect(result.unavailable.map((item) => item.bookSlug)).toEqual(['no-such-book', SECOND!.slug]);
      await h.database.sql`UPDATE books SET status = 'published' WHERE slug = ${SECOND!.slug}`;
    });

    it('refuse impossible carts', async () => {
      for (const items of [[], [hardcover(0)], [hardcover(100)], [hardcover(1.5)], [hardcover(), hardcover()], [{ ...hardcover(), format: 'Scroll' }]]) {
        expect((await h.browser().post('/cart/quote', { items })).status, JSON.stringify(items)).toBe(400);
      }
    });
  });

  describe('placing', () => {
    it('saves the order, its lines and its emails together', async () => {
      const buyer = await h.signUp('buyer@example.com');
      const answer = await place(buyer, orderFor(3398, { items: [hardcover(2)], promoCode: 'SCHOLAR15' }));
      expect(answer.status).toBe(201);
      const number = answer.data.number as string;
      expect(number).toMatch(/^XLV-ORD-\d{4}-\d{6}$/);

      const order = (await buyer.get(`/orders/${number}`)).data as unknown as Order;
      expect(order).toMatchObject({
        status: 'awaiting_payment',
        subtotalCents: 3998,
        discountCents: 600,
        totalCents: 3398,
        promoCode: 'SCHOLAR15',
        itemCount: 2,
        address,
        lines: [{ title: PRICED!.title, format: 'Hardcover', quantity: 2, unitPriceCents: 1999, lineTotalCents: 3998 }],
      });
      expect(order.lines[0]?.isbn).toBeTruthy();
      expect(Math.abs(Date.parse(order.placedAt) - Date.now())).toBeLessThan(60_000);

      // To the confirmed account address, never the one typed at checkout.
      const [mail] = h.outbox.filter((message) => message.subject.includes(number) && message.to !== NOTICE);
      expect(mail).toMatchObject({ to: 'buyer@example.com' });
      expect(mail?.text).toMatch(/awaiting payment\. Nothing has been charged/);
      expect(h.outbox.some((message) => message.to === NOTICE && message.subject.includes(number))).toBe(true);
      expect(h.outbox.some((message) => message.to === address.email)).toBe(false);
    });

    it('saves nothing at all when one part fails', async () => {
      const buyer = await h.signUp('atomic@example.com');
      const { sql } = h.database;
      const count = async () => (await sql`SELECT (SELECT count(*) FROM orders) AS orders,
        (SELECT count(*) FROM order_items) AS lines, (SELECT count(*) FROM email_outbox) AS emails`)[0];
      const before = await count();
      // The staff notice is the last thing saved.
      await sql`ALTER TABLE email_outbox ADD CONSTRAINT no_notice CHECK (template_key <> 'staff_notice') NOT VALID`;
      const body = orderFor(1999);
      expect((await place(buyer, body)).status).toBe(500);
      expect(await count()).toEqual(before);
      expect((await buyer.get(`/orders/attempts/${body.idempotencyKey}`)).status).toBe(404);
      await sql`ALTER TABLE email_outbox DROP CONSTRAINT no_notice`;
      expect((await place(buyer, body)).status).toBe(201);
    });

    it('makes a look-up wait for an order that is being saved', async () => {
      const buyer = await h.signUp('slow@example.com');
      const { sql } = h.database;
      const body = orderFor(1999);
      let release: () => void = () => undefined;
      const blocked = new Promise<void>((resolve) => (release = resolve));
      let locked: () => void = () => undefined;
      const ready = new Promise<void>((resolve) => (locked = resolve));
      // Holds the number counter, so the order cannot finish.
      const holder = sql.begin(async (tx) => {
        await tx`SELECT 1 FROM reference_counters WHERE prefix = 'XLV-ORD' FOR UPDATE`;
        locked();
        await blocked;
      });
      await ready;
      const order = place(buyer, body);
      await vi.waitFor(async () => {
        expect((await sql`SELECT 1 FROM pg_locks WHERE NOT granted`).length).toBeGreaterThan(0);
      });
      const lookup = buyer.get(`/orders/attempts/${body.idempotencyKey}`);
      release();
      await holder;
      expect((await order).status).toBe(201);
      expect((await lookup).data).toEqual({ number: (await order).data.number });
    });

    it('keeps what was ordered when the book changes later', async () => {
      const buyer = await h.signUp('history@example.com');
      const { data } = await place(buyer, orderFor(1999));
      await h.database.sql`UPDATE book_formats SET price_usd = 50 WHERE book_slug = ${PRICED!.slug} AND format = 'Hardcover'`;
      await h.database.sql`UPDATE books SET title = 'Renamed' WHERE slug = ${PRICED!.slug}`;
      const order = (await buyer.get(`/orders/${data.number as string}`)).data as unknown as Order;
      expect(order).toMatchObject({ totalCents: 1999, lines: [{ title: PRICED!.title }] });
      await h.database.sql`UPDATE book_formats SET price_usd = 19.99 WHERE book_slug = ${PRICED!.slug} AND format = 'Hardcover'`;
      await h.database.sql`UPDATE books SET title = ${PRICED!.title} WHERE slug = ${PRICED!.slug}`;
    });

    it('makes one order from ten identical requests at once, and refuses the key for another body', async () => {
      const buyer = await h.signUp('double@example.com');
      const before = await countOrders();
      const mails = h.outbox.length;
      const body = orderFor(1999);
      const answers = await Promise.all(Array.from({ length: 10 }, () => place(buyer, body)));
      expect(answers.map((a) => a.status).sort()).toEqual([...Array<number>(9).fill(200), 201]);
      expect(new Set(answers.map((a) => a.data.number)).size).toBe(1);
      expect(await countOrders()).toBe(before + 1);
      expect(h.outbox.length).toBe(mails + 2);

      const other = await place(buyer, { ...body, address: { ...address, city: 'Delhi' } });
      expect([other.status, other.error?.code]).toEqual([409, 'IDEMPOTENCY_KEY_REUSED']);
      expect(await countOrders()).toBe(before + 1);
      expect((await buyer.get(`/orders/attempts/${body.idempotencyKey}`)).data).toEqual({ number: answers[0]!.data.number });
    });

    it('gives different orders at the same moment different numbers', async () => {
      const buyers: TestBrowser[] = [];
      for (const name of ['one', 'two', 'three']) buyers.push(await h.signUp(`${name}@example.com`));
      const answers = await Promise.all(buyers.map((buyer) => place(buyer, orderFor(1999))));
      expect(new Set(answers.map((a) => a.data.number)).size).toBe(3);
    });

    it('places nothing when the total, the code or a book is not what was shown', async () => {
      const buyer = await h.signUp('changed@example.com');
      const before = await countOrders();
      const total = await place(buyer, orderFor(1500));
      expect([total.status, total.error?.code, total.error?.fields?.totalCents]).toEqual([409, 'TOTAL_CHANGED', '1999']);
      const promo = await place(buyer, orderFor(1999, { promoCode: 'BOGUS' }));
      expect([promo.status, promo.error?.code]).toEqual([409, 'PROMO_NOT_VALID']);
      const gone = await place(buyer, orderFor(1999, { items: [hardcover(), { ...hardcover(), bookSlug: 'gone' }] }));
      expect([gone.status, gone.error?.code]).toEqual([409, 'ITEM_UNAVAILABLE']);
      expect(await countOrders()).toBe(before);
    });

    it('refuses anything the server decides itself', async () => {
      const buyer = await h.signUp('sneaky@example.com');
      const before = await countOrders();
      for (const extra of [{ status: 'paid' }, { totalCents: 1 }, { userId: randomUUID() }, { placedAt: '2020-01-01' }, { currency: 'INR' }]) {
        expect((await place(buyer, orderFor(1999, extra))).status, JSON.stringify(extra)).toBe(400);
      }
      const cheap = orderFor(1, { items: [{ ...hardcover(), unitPriceCents: 1 }] });
      expect((await place(buyer, cheap)).status).toBe(400);
      expect((await place(buyer, orderFor(1999, { idempotencyKey: 'x' }))).status).toBe(400);
      expect(await countOrders()).toBe(before);
    });

    it('needs the account that checkout was opened with', async () => {
      const first = await h.signUp('first@example.com');
      const firstId = await accountId(first);
      expect((await h.browser().post('/orders', orderFor(1999))).status).toBe(401);
      expect((await first.post('/orders', orderFor(1999))).error?.code).toBe('ACCOUNT_REQUIRED');
      await h.signUp('second@example.com');
      await first.signIn('second@example.com');
      const before = await countOrders();
      const answer = await first.call('POST', '/orders', orderFor(1999), { 'x-account-id': firstId });
      expect([answer.status, answer.error?.code]).toEqual([409, 'ACCOUNT_CHANGED']);
      expect(await countOrders()).toBe(before);
    });

    it('does not ask for payment when the total is zero', async () => {
      const buyer = await h.signUp('free@example.com');
      const format = FREE!.formats.find((f) => f.samplePriceUsd === 0)!.format;
      const answer = await place(buyer, orderFor(0, { items: [{ bookSlug: FREE!.slug, format, quantity: 1 }] }));
      const order = (await buyer.get(`/orders/${answer.data.number as string}`)).data as unknown as Order;
      expect(order).toMatchObject({ status: 'no_payment_due', totalCents: 0 });
      expect(h.outbox.findLast((m) => m.to === 'free@example.com')?.text).toMatch(/nothing to pay/);
    });

    it('stops one account after twenty orders in an hour', async () => {
      const buyer = await h.signUp('eager@example.com');
      const statuses: number[] = [];
      for (let index = 0; index < 21; index += 1) statuses.push((await place(buyer, orderFor(1999))).status);
      expect(statuses).toEqual([...Array<number>(20).fill(201), 429]);
      const page = await buyer.get('/orders?page=1');
      expect(page.data).toHaveLength(20);
      expect((await buyer.get('/orders?page=2')).data).toEqual([]);
    });
  });

  describe('reading', () => {
    it("answers the same for another person's order and a made-up number", async () => {
      const owner = await h.signUp('owner@example.com');
      const stranger = await h.signUp('stranger@example.com');
      const body = orderFor(1999);
      const number = (await place(owner, body)).data.number as string;
      expect(((await owner.get('/orders')).data as unknown as OrderSummary[]).map((o) => o.number)).toEqual([number]);

      const foreign = await stranger.get(`/orders/${number}`);
      const madeUp = await stranger.get('/orders/XLV-ORD-2026-999999');
      expect([foreign.status, foreign.error]).toEqual([404, madeUp.error]);
      expect((await stranger.get('/orders/nonsense%00')).status).toBe(404);
      expect((await stranger.get(`/orders/attempts/${body.idempotencyKey}`)).status).toBe(404);
      expect((await stranger.get('/orders')).data).toEqual([]);
      expect((await h.browser().get(`/orders/${number}`)).status).toBe(401);
      for (const route of [`/staff/orders/${number}`, '/staff/orders', '/staff/inbox']) {
        expect((await stranger.get(route)).error?.code, route).toBe('STAFF_ONLY');
        expect((await h.browser().get(route)).status, route).toBe(401);
      }
    });
  });

  describe('staff', () => {
    it('find, handle and cancel orders, and every change is recorded', async () => {
      const buyer = await h.signUp('customer_1@example.com');
      const staff = await h.signUpStaff('editor@example.com');
      const number = (await place(buyer, orderFor(1999))).data.number as string;
      const found = async (query: string) =>
        ((await staff.get(`/staff/orders?${query}`)).data as unknown as OrderSummary[]).map((o) => o.number);
      expect(await found(`q=${number.toLowerCase()}`)).toEqual([number]);
      expect(await found('q=%25%25%25')).toEqual([]);
      const open = ((await staff.get('/staff/inbox')).data as unknown as InboxCounts).orders;

      expect((await staff.call('PUT', `/staff/orders/${number}/handled`, { handled: true })).status).toBe(200);
      expect(await found(`q=${number}`)).toEqual([]);
      expect(await found(`q=${number}&state=handled`)).toEqual([number]);
      expect(((await staff.get('/staff/inbox')).data as unknown as InboxCounts).orders).toBe(open - 1);

      expect((await staff.post(`/staff/orders/${number}/cancel`)).status).toBe(200);
      const again = await staff.post(`/staff/orders/${number}/cancel`);
      expect([again.status, again.error?.code]).toEqual([409, 'ORDER_NOT_CANCELLABLE']);
      expect((await staff.get(`/staff/orders/${number}`)).data as unknown as StaffOrder).toMatchObject({
        status: 'cancelled',
        accountEmail: 'customer_1@example.com',
      });
      expect((await buyer.get(`/orders/${number}`)).data.status).toBe('cancelled');
      expect(h.outbox.filter((m) => m.to === 'customer_1@example.com' && /was cancelled/.test(m.subject))).toHaveLength(1);
      expect((await staff.post('/staff/orders/XLV-ORD-2026-999999/cancel')).status).toBe(404);

      const actions = await h.database.sql<{ action: string; actor: string }[]>`
        SELECT a.action, u.email AS actor FROM audit_log a JOIN users u ON u.id = a.actor_user_id
        WHERE a.entity_type = 'order' AND a.entity_id = ${number} ORDER BY a.id`;
      expect(actions.map((a) => [a.action, a.actor])).toEqual([
        ['order.handled', 'editor@example.com'],
        ['order.cancelled', 'editor@example.com'],
      ]);
    });
  });
});
