import {
  handledRequestSchema,
  inboxQuerySchema,
  inquiryQuerySchema,
  orderNumberSchema,
  subscriberQuerySchema,
  type InboxCounts,
} from '@xilvoraink/contracts';
import { Hono, type Context } from 'hono';
import * as z from 'zod';
import { ok } from '../http/envelope';
import { pageMeta, pageRange } from '../http/paging';
import { validateRequest } from '../http/validate';
import {
  clientInfo,
  requireSession,
  requireStaff,
  type SignedInVariables,
} from '../middleware/session';
import type { InquiryService } from '../services/inquiryService';
import type { NewsletterService } from '../services/newsletterService';
import type { OrderService, StaffActor } from '../services/orderService';

export interface StaffRoutesDeps {
  orders: OrderService;
  inquiries: InquiryService;
  newsletter: NewsletterService;
}

const idParam = z.object({ id: z.uuid() });
const numberParam = z.object({ number: orderNumberSchema });

const actor = (c: Context<{ Variables: SignedInVariables }>): StaffActor => ({
  id: c.get('session').user.id,
  client: clientInfo(c),
});

/** Every staff route belongs in this router: the guards below cover all of them. */
export function createStaffRoutes(deps: StaffRoutesDeps): Hono<{ Variables: SignedInVariables }> {
  const { orders, inquiries, newsletter } = deps;
  const router = new Hono<{ Variables: SignedInVariables }>();
  router.use('*', requireSession, requireStaff);

  router.get('/access', (c) => ok(c, { roles: c.get('session').account.roles }));

  router.get('/inbox', async (c) => {
    const [messages, openOrders, subscribers] = await Promise.all([
      inquiries.countOpen(),
      orders.countOpen(),
      newsletter.count(),
    ]);
    const counts: InboxCounts = { ...messages, orders: openOrders, subscribers };
    return ok(c, counts);
  });

  router.get('/inquiries', validateRequest('query', inquiryQuerySchema), async (c) => {
    const { kind, page, ...query } = c.req.valid('query');
    const result = await inquiries.list(kind, query, pageRange(page));
    return ok(c, result.inquiries, 200, pageMeta(page, result.total));
  });

  router.put(
    '/inquiries/:id/handled',
    validateRequest('param', idParam),
    validateRequest('json', handledRequestSchema),
    async (c) => {
      await inquiries.setHandled(actor(c), c.req.valid('param').id, c.req.valid('json').handled);
      return ok(c, { status: 'saved' });
    },
  );

  router.get('/orders', validateRequest('query', inboxQuerySchema), async (c) => {
    const { page, ...query } = c.req.valid('query');
    const result = await orders.listForStaff(query, pageRange(page));
    return ok(c, result.orders, 200, pageMeta(page, result.total));
  });

  router.get('/orders/:number', validateRequest('param', numberParam), async (c) =>
    ok(c, await orders.getForStaff(c.req.valid('param').number)),
  );

  router.put(
    '/orders/:number/handled',
    validateRequest('param', numberParam),
    validateRequest('json', handledRequestSchema),
    async (c) => {
      await orders.setHandled(actor(c), c.req.valid('param').number, c.req.valid('json').handled);
      return ok(c, { status: 'saved' });
    },
  );

  router.post('/orders/:number/cancel', validateRequest('param', numberParam), async (c) => {
    await orders.cancel(actor(c), c.req.valid('param').number);
    return ok(c, { status: 'cancelled' });
  });

  router.get('/subscribers', validateRequest('query', subscriberQuerySchema), async (c) => {
    const { q, page } = c.req.valid('query');
    const result = await newsletter.list(q, pageRange(page));
    return ok(c, result.subscribers, 200, pageMeta(page, result.total));
  });

  router.delete('/subscribers/:id', validateRequest('param', idParam), async (c) => {
    await newsletter.remove(actor(c), c.req.valid('param').id);
    return ok(c, { status: 'removed' });
  });

  return router;
}
