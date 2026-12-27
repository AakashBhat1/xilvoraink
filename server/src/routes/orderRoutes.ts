import {
  idempotencyKeySchema,
  orderNumberSchema,
  orderRequestSchema,
  pageQuerySchema,
  quoteRequestSchema,
} from '@xilvoraink/contracts';
import { Hono } from 'hono';
import * as z from 'zod';
import { ok } from '../http/envelope';
import { badRequest, notFound } from '../http/errors';
import { pageMeta, pageRange } from '../http/paging';
import { validateRequest } from '../http/validate';
import { createRateLimiter } from '../middleware/rateLimit';
import { ACCOUNT_HEADER, requireSession, type SignedInVariables } from '../middleware/session';
import type { OrderService } from '../services/orderService';

const MINUTE_MS = 60_000;

/** Prices a cart for anyone, also before signing in. Saves nothing. */
export function createCartRoutes(orders: OrderService): Hono {
  const router = new Hono();
  // Promo codes could otherwise be guessed at full speed.
  const quoteLimit = createRateLimiter({ keyPrefix: 'cart-quote', limit: 120, windowMs: MINUTE_MS });
  router.post('/quote', quoteLimit.middleware, validateRequest('json', quoteRequestSchema), async (c) =>
    ok(c, await orders.quote(c.req.valid('json'))),
  );
  return router;
}

/** The signed-in person's own orders. Other people's look like orders that do not exist. */
export function createOrderRoutes(orders: OrderService): Hono<{ Variables: SignedInVariables }> {
  const router = new Hono<{ Variables: SignedInVariables }>();
  router.use('*', requireSession);

  router.post('/', validateRequest('json', orderRequestSchema), async (c) => {
    // `requireSession` compares it with the session. Here it must be present, so an order never
    // goes to a different account than the one checkout was opened with.
    if (!c.req.header(ACCOUNT_HEADER)) {
      throw badRequest(`The ${ACCOUNT_HEADER} header is required.`, 'ACCOUNT_REQUIRED');
    }
    const { number, created } = await orders.place(c.get('session').user, c.req.valid('json'));
    return ok(c, { number }, created ? 201 : 200);
  });

  router.get('/', validateRequest('query', pageQuerySchema), async (c) => {
    const { page } = c.req.valid('query');
    const result = await orders.list(c.get('session').user.id, pageRange(page));
    return ok(c, result.orders, 200, pageMeta(page, result.total));
  });

  // Lets checkout find out what happened when the answer to an order was lost.
  router.get('/attempts/:key', validateRequest('param', z.object({ key: idempotencyKeySchema })), async (c) =>
    ok(c, await orders.findAttempt(c.get('session').user.id, c.req.valid('param').key)),
  );

  router.get('/:number', async (c) => {
    const number = orderNumberSchema.safeParse(c.req.param('number'));
    if (!number.success) throw notFound('We could not find this order.', 'ORDER_NOT_FOUND');
    return ok(c, await orders.get(c.get('session').user.id, number.data));
  });

  return router;
}
