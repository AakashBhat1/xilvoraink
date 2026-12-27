import type {
  InboxQuery,
  Order,
  OrderAddress,
  OrderItemInput,
  OrderLine,
  OrderStatus,
  OrderSummary,
  PaymentPreference,
  StaffOrder,
  StaffOrderSummary,
} from '@xilvoraink/contracts';
import { inTransaction, type Sql, type Tx } from '../db/client';
import type { OrderableFormat, PromoCode } from '../services/orderPricing';
import { likePattern } from './likePattern';

export interface NewOrder {
  number: string;
  userId: string;
  idempotencyKey: string;
  requestHash: Buffer;
  status: OrderStatus;
  currency: string;
  subtotalCents: number;
  discountCents: number;
  promoCode: string | null;
  paymentPreference: PaymentPreference;
  address: OrderAddress;
  lines: readonly OrderLine[];
}

export interface Page {
  limit: number;
  offset: number;
}

type WithDates<T extends { placedAt: string }> = Omit<T, 'placedAt'> & { placedAt: Date };
type StaffDates<T extends { placedAt: string; handledAt: string | null }> = Omit<
  T,
  'placedAt' | 'handledAt'
> & { placedAt: Date; handledAt: Date | null };

export type OrderRepository = ReturnType<typeof createOrderRepository>;

export function createOrderRepository(sql: Sql) {
  // Amounts are bigint, which the driver returns as text. They stay far below 2^53.
  const summaryColumns = sql`
    o.number, o.status, o.placed_at AS "placedAt", o.currency, o.total_cents::float8 AS "totalCents",
    (SELECT sum(i.quantity)::int FROM public.order_items i WHERE i.order_id = o.id) AS "itemCount"`;
  const staffSummaryColumns = sql`${summaryColumns}, o.customer_name AS "customerName",
    o.customer_email AS "customerEmail", o.handled_at AS "handledAt"`;
  const detailColumns = sql`${summaryColumns},
    o.subtotal_cents::float8 AS "subtotalCents", o.discount_cents::float8 AS "discountCents",
    o.promo_code AS "promoCode", o.payment_preference AS "paymentPreference",
    jsonb_build_object('name', o.customer_name, 'email', o.customer_email,
      'institution', o.institution, 'street', o.street, 'city', o.city, 'country', o.country,
      'postalCode', o.postal_code) AS address,
    (SELECT jsonb_agg(jsonb_build_object('bookSlug', i.book_slug, 'format', i.format,
        'title', i.title, 'isbn', i.isbn, 'quantity', i.quantity,
        'unitPriceCents', i.unit_price_cents, 'lineTotalCents', i.unit_price_cents * i.quantity)
      ORDER BY i.position) FROM public.order_items i WHERE i.order_id = o.id) AS lines`;

  return {
    inTransaction: <T>(work: (tx: Tx) => Promise<T>): Promise<T> => inTransaction(sql, work),

    /** One order at a time per account, so a repeated request waits and finds the first one. */
    async lockBuyer(tx: Tx, userId: string): Promise<void> {
      await tx`SELECT id FROM public.users WHERE id = ${userId} FOR NO KEY UPDATE`;
    },

    async findOrderable(items: readonly OrderItemInput[], db: Sql | Tx = sql): Promise<OrderableFormat[]> {
      return db<OrderableFormat[]>`
        SELECT b.slug AS "bookSlug", f.format, b.title, f.isbn,
          (f.price_usd * 100)::float8 AS "unitPriceCents"
        FROM public.books b JOIN public.book_formats f ON f.book_slug = b.slug
        WHERE b.status = 'published' AND b.slug = ANY (${items.map((item) => item.bookSlug)})`;
    },

    async findPromo(code: string, db: Sql | Tx = sql): Promise<PromoCode | undefined> {
      const [promo] = await db<PromoCode[]>`
        SELECT code, percent_off AS "percentOff", description FROM public.promo_codes
        WHERE code = ${code} AND active AND (ends_at IS NULL OR ends_at > now())`;
      return promo;
    },

    async findAttempt(
      userId: string,
      idempotencyKey: string,
      tx: Tx,
    ): Promise<{ number: string; requestHash: Buffer } | undefined> {
      const [order] = await tx<{ number: string; requestHash: Buffer }[]>`
        SELECT number, request_hash AS "requestHash" FROM public.orders
        WHERE user_id = ${userId} AND idempotency_key = ${idempotencyKey}`;
      return order;
    },

    async countRecent(tx: Tx, userId: string): Promise<number> {
      const [row] = await tx<{ count: number }[]>`
        SELECT count(*)::int AS count FROM public.orders
        WHERE user_id = ${userId} AND placed_at > now() - interval '1 hour'`;
      return row?.count ?? 0;
    },

    async add(tx: Tx, order: NewOrder): Promise<void> {
      const { address } = order;
      const [row] = await tx<{ id: string }[]>`
        INSERT INTO public.orders (number, user_id, idempotency_key, request_hash, status, currency,
          subtotal_cents, discount_cents, promo_code, payment_preference, customer_name,
          customer_email, institution, street, city, country, postal_code)
        VALUES (${order.number}, ${order.userId}, ${order.idempotencyKey}, ${order.requestHash},
          ${order.status}, ${order.currency}, ${order.subtotalCents}, ${order.discountCents},
          ${order.promoCode}, ${order.paymentPreference}, ${address.name}, ${address.email},
          ${address.institution}, ${address.street}, ${address.city}, ${address.country},
          ${address.postalCode})
        RETURNING id`;
      if (!row) throw new Error('The order was not saved.');
      await tx`INSERT INTO public.order_items ${tx(
        order.lines.map((line, position) => ({
          order_id: row.id,
          position,
          book_slug: line.bookSlug,
          format: line.format,
          title: line.title,
          isbn: line.isbn,
          quantity: line.quantity,
          unit_price_cents: line.unitPriceCents,
        })),
      )}`;
    },

    async listForUser(userId: string, page: Page): Promise<{ orders: OrderSummary[]; total: number }> {
      const [rows, [count]] = await Promise.all([
        sql<WithDates<OrderSummary>[]>`
          SELECT ${summaryColumns} FROM public.orders o WHERE o.user_id = ${userId}
          ORDER BY o.placed_at DESC, o.id DESC LIMIT ${page.limit} OFFSET ${page.offset}`,
        sql<{ total: number }[]>`
          SELECT count(*)::int AS total FROM public.orders WHERE user_id = ${userId}`,
      ]);
      return {
        orders: rows.map((row) => ({ ...row, placedAt: row.placedAt.toISOString() })),
        total: count?.total ?? 0,
      };
    },

    async findForUser(userId: string, number: string): Promise<Order | undefined> {
      const [row] = await sql<WithDates<Order>[]>`
        SELECT ${detailColumns} FROM public.orders o
        WHERE o.number = ${number} AND o.user_id = ${userId}`;
      return row ? { ...row, placedAt: row.placedAt.toISOString() } : undefined;
    },

    async listForStaff(
      { state, q }: Pick<InboxQuery, 'state' | 'q'>,
      page: Page,
    ): Promise<{ orders: StaffOrderSummary[]; total: number }> {
      const pattern = likePattern(q);
      const matches = sql`
        (${state} = 'all' OR (o.handled_at IS NOT NULL) = (${state} = 'handled'))
        AND (${q} = '' OR o.number ILIKE ${pattern} OR o.customer_email ILIKE ${pattern}
          OR o.customer_name ILIKE ${pattern})`;
      const [rows, [count]] = await Promise.all([
        sql<StaffDates<StaffOrderSummary>[]>`
          SELECT ${staffSummaryColumns} FROM public.orders o WHERE ${matches}
          ORDER BY o.placed_at DESC, o.id DESC LIMIT ${page.limit} OFFSET ${page.offset}`,
        sql<{ total: number }[]>`SELECT count(*)::int AS total FROM public.orders o WHERE ${matches}`,
      ]);
      return { orders: rows.map(staffDates), total: count?.total ?? 0 };
    },

    async findForStaff(number: string, db: Sql | Tx = sql): Promise<StaffOrder | undefined> {
      const [row] = await db<StaffDates<StaffOrder>[]>`
        SELECT ${detailColumns}, o.handled_at AS "handledAt", u.email AS "accountEmail"
        FROM public.orders o JOIN public.users u ON u.id = o.user_id
        WHERE o.number = ${number}`;
      return row ? staffDates(row) : undefined;
    },

    async setHandled(tx: Tx, number: string, handled: boolean): Promise<boolean> {
      const updated = await tx`
        UPDATE public.orders SET handled_at = CASE WHEN ${handled} THEN coalesce(handled_at, now()) END
        WHERE number = ${number}`;
      return updated.count === 1;
    },

    /** Changes the status only from one of `from`. False when it was something else. */
    async cancel(tx: Tx, number: string, from: readonly OrderStatus[]): Promise<boolean> {
      const updated = await tx`
        UPDATE public.orders SET status = 'cancelled', cancelled_at = now()
        WHERE number = ${number} AND status = ANY (${[...from]})`;
      return updated.count === 1;
    },

    async countOpen(): Promise<number> {
      const [row] = await sql<{ count: number }[]>`
        SELECT count(*)::int AS count FROM public.orders WHERE handled_at IS NULL`;
      return row?.count ?? 0;
    },
  };
}

function staffDates<T extends { placedAt: Date; handledAt: Date | null }>(
  row: T,
): Omit<T, 'placedAt' | 'handledAt'> & { placedAt: string; handledAt: string | null } {
  return {
    ...row,
    placedAt: row.placedAt.toISOString(),
    handledAt: row.handledAt?.toISOString() ?? null,
  };
}
