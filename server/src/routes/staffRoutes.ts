import { Hono } from 'hono';
import { ok } from '../http/envelope';
import { requireSession, requireStaff, type SignedInVariables } from '../middleware/session';

/** Every staff route belongs in this router: the guards below cover all of them. */
export function createStaffRoutes(): Hono<{ Variables: SignedInVariables }> {
  const router = new Hono<{ Variables: SignedInVariables }>();
  router.use('*', requireSession, requireStaff);

  router.get('/access', (c) => ok(c, { roles: c.get('session').account.roles }));

  return router;
}
