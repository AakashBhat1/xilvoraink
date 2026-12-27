import type {
  InboxQuery,
  Order,
  OrderRequest,
  OrderStatus,
  OrderSummary,
  Quote,
  QuoteRequest,
  StaffOrder,
  StaffOrderSummary,
} from '@xilvoraink/contracts';
import type { Sql, Tx } from '../db/client';
import { conflict, notFound, rateLimited } from '../http/errors';
import { deskMessages } from '../mail/deskMessages';
import type { UserRecord } from '../repositories/accountRepository';
import { addAuditEntry } from '../repositories/auditLog';
import type { OrderRepository, Page } from '../repositories/orderRepository';
import { nextReference } from '../repositories/referenceNumbers';
import type { EmailService } from './emailService';
import { contentHash, keyReused } from './idempotency';
import { priceItems } from './orderPricing';
import type { ClientInfo } from './sessionService';

const MAX_ORDERS_PER_HOUR = 20;

/** Which orders staff can cancel. Every other change is refused. */
const CANCELLABLE: readonly OrderStatus[] = ['awaiting_payment', 'no_payment_due'];

export interface StaffActor {
  id: string;
  client: ClientInfo;
}

export interface OrderServiceDeps {
  orders: OrderRepository;
  email: EmailService;
  origin: string;
  /** Where new orders are announced; staff see them in the inbox either way. */
  staffEmail?: string;
}

const orderNotFound = () => notFound('We could not find this order.', 'ORDER_NOT_FOUND');

export type OrderService = ReturnType<typeof createOrderService>;

export function createOrderService({ orders, email, origin, staffEmail }: OrderServiceDeps) {
  const quote = async ({ items, promoCode }: QuoteRequest, db?: Sql | Tx): Promise<Quote> => {
    const orderable = await orders.findOrderable(items, db);
    const promo = promoCode ? await orders.findPromo(promoCode, db) : undefined;
    return { ...priceItems(items, orderable, promo), promoRejected: promoCode !== '' && !promo };
  };

  const requireAsShown = (current: Quote, expectedTotalCents: number): void => {
    if (current.unavailable.length > 0) {
      throw conflict('Something in your cart can no longer be ordered.', 'ITEM_UNAVAILABLE');
    }
    if (current.promoRejected) {
      throw conflict('The promo code is no longer valid.', 'PROMO_NOT_VALID');
    }
    if (current.totalCents !== expectedTotalCents) {
      throw conflict(
        'The total has changed. Check the new total and place the order again.',
        'TOTAL_CHANGED',
        { totalCents: String(current.totalCents) },
      );
    }
  };

  return {
    quote: (request: QuoteRequest): Promise<Quote> => quote(request),

    /**
     * Places an order once per idempotency key. The order, its lines and its emails are saved
     * together. `created` is false when the same request had already been saved.
     */
    async place(user: UserRecord, request: OrderRequest): Promise<{ number: string; created: boolean }> {
      const { idempotencyKey, expectedTotalCents, ...content } = request;
      const requestHash = contentHash({ ...content, expectedTotalCents });
      const result = await orders.inTransaction(async (tx) => {
        await orders.lockBuyer(tx, user.id);
        const earlier = await orders.findAttempt(user.id, idempotencyKey, tx);
        if (earlier) {
          if (!earlier.requestHash.equals(requestHash)) throw keyReused();
          return { number: earlier.number, created: false };
        }
        if ((await orders.countRecent(tx, user.id)) >= MAX_ORDERS_PER_HOUR) {
          throw rateLimited('You have placed many orders in the last hour. Please try again later.');
        }
        const current = await quote(request, tx);
        requireAsShown(current, expectedTotalCents);

        const number = await nextReference(tx, 'XLV-ORD');
        const { currency, totalCents, lines } = current;
        await orders.add(tx, {
          number,
          userId: user.id,
          idempotencyKey,
          requestHash,
          status: totalCents > 0 ? 'awaiting_payment' : 'no_payment_due',
          currency,
          subtotalCents: current.subtotalCents,
          discountCents: current.discountCents,
          promoCode: current.promo?.code ?? null,
          paymentPreference: request.paymentPreference,
          address: request.address,
          lines,
        });
        // To the confirmed address of the account; the one typed at checkout could be anyone's.
        await email.enqueue(
          'order_placed',
          deskMessages.orderPlaced(user.email, user.name, origin, { number, currency, totalCents, lines }),
          tx,
        );
        if (staffEmail) {
          await email.enqueueIfRoom(
            'staff_notice',
            deskMessages.staffNotice(staffEmail, origin, 'New order', number, `/staff/inbox?tab=orders&q=${number}`),
            tx,
          );
        }
        return { number, created: true };
      });
      if (result.created) email.runSoon();
      return result;
    },

    /** Waits for an order that is being saved right now, so "not found" is the final answer for it. */
    async findAttempt(userId: string, idempotencyKey: string): Promise<{ number: string }> {
      const attempt = await orders.inTransaction(async (tx) => {
        await orders.lockBuyer(tx, userId);
        return orders.findAttempt(userId, idempotencyKey, tx);
      });
      if (!attempt) throw orderNotFound();
      return { number: attempt.number };
    },

    list: (userId: string, page: Page): Promise<{ orders: OrderSummary[]; total: number }> =>
      orders.listForUser(userId, page),

    /** The same answer for someone else's order and for a number that does not exist. */
    async get(userId: string, number: string): Promise<Order> {
      const order = await orders.findForUser(userId, number);
      if (!order) throw orderNotFound();
      return order;
    },

    listForStaff: (
      query: Pick<InboxQuery, 'state' | 'q'>,
      page: Page,
    ): Promise<{ orders: StaffOrderSummary[]; total: number }> => orders.listForStaff(query, page),

    async getForStaff(number: string): Promise<StaffOrder> {
      const order = await orders.findForStaff(number);
      if (!order) throw orderNotFound();
      return order;
    },

    async setHandled(actor: StaffActor, number: string, handled: boolean): Promise<void> {
      await orders.inTransaction(async (tx) => {
        if (!(await orders.setHandled(tx, number, handled))) throw orderNotFound();
        await addAuditEntry(tx, {
          action: handled ? 'order.handled' : 'order.reopened',
          entityType: 'order',
          entityId: number,
          actorId: actor.id,
          ip: actor.client.ip,
        });
      });
    },

    async cancel(actor: StaffActor, number: string): Promise<void> {
      await orders.inTransaction(async (tx) => {
        const cancelled = await orders.cancel(tx, number, CANCELLABLE);
        const order = await orders.findForStaff(number, tx);
        if (!order) throw orderNotFound();
        if (!cancelled) throw conflict('This order is already cancelled.', 'ORDER_NOT_CANCELLABLE');
        await addAuditEntry(tx, {
          action: 'order.cancelled',
          entityType: 'order',
          entityId: number,
          actorId: actor.id,
          ip: actor.client.ip,
        });
        await email.enqueue(
          'order_cancelled',
          deskMessages.orderCancelled(order.accountEmail, order.address.name, origin, number),
          tx,
        );
      });
      email.runSoon();
    },

    countOpen: (): Promise<number> => orders.countOpen(),
  };
}
