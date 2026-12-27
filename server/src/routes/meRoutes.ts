import {
  changePasswordRequestSchema,
  disableTwoFactorRequestSchema,
  guestImportRequestSchema,
  historyItemInputSchema,
  passwordConfirmationSchema,
  savedItemInputSchema,
  savedItemKeySchema,
  twoFactorCodeRequestSchema,
  updateProfileRequestSchema,
} from '@xilvoraink/contracts';
import { Hono } from 'hono';
import * as z from 'zod';
import { ok } from '../http/envelope';
import { conflict, notFound } from '../http/errors';
import { validateRequest } from '../http/validate';
import {
  clientInfo,
  requireSession,
  type AuthCookies,
  type SignedInVariables,
} from '../middleware/session';
import type { ReaderRepository } from '../repositories/readerRepository';
import type { AccountService } from '../services/accountService';
import type { SessionService } from '../services/sessionService';
import type { TwoFactorService } from '../services/twoFactorService';

export interface MeRoutesDeps {
  accountService: AccountService;
  sessionService: SessionService;
  twoFactorService: TwoFactorService;
  reader: ReaderRepository;
  cookies: AuthCookies;
}

/** Everything here acts on the signed-in person. No route accepts a user id. */
export function createMeRoutes(deps: MeRoutesDeps): Hono<{ Variables: SignedInVariables }> {
  const { accountService, sessionService, twoFactorService, reader, cookies } = deps;
  const router = new Hono<{ Variables: SignedInVariables }>();
  router.use('*', requireSession);

  router.put('/profile', validateRequest('json', updateProfileRequestSchema), async (c) => {
    await accountService.updateProfile(c.get('session'), c.req.valid('json'));
    return ok(c, { status: 'saved' });
  });

  router.post('/password', validateRequest('json', changePasswordRequestSchema), async (c) => {
    const session = await accountService.changePassword(
      c.get('session'),
      c.req.valid('json'),
      clientInfo(c),
    );
    cookies.writeSession(c, session);
    return ok(c, session.account);
  });

  router.post('/two-factor/setup', validateRequest('json', passwordConfirmationSchema), async (c) =>
    ok(c, await twoFactorService.beginSetup(c.get('session'), c.req.valid('json').password)),
  );

  router.post('/two-factor/confirm', validateRequest('json', twoFactorCodeRequestSchema), async (c) => {
    const { recoveryCodes, session } = await twoFactorService.confirmSetup(
      c.get('session'),
      c.req.valid('json').code,
      clientInfo(c),
    );
    cookies.writeSession(c, session);
    return ok(c, { recoveryCodes });
  });

  router.post('/two-factor/disable', validateRequest('json', disableTwoFactorRequestSchema), async (c) => {
    const session = await twoFactorService.disable(c.get('session'), c.req.valid('json'), clientInfo(c));
    cookies.writeSession(c, session);
    return ok(c, session.account);
  });

  router.get('/sessions', async (c) => ok(c, await sessionService.list(c.get('session'))));

  router.delete('/sessions', async (c) => {
    await sessionService.endOthers(c.get('session'));
    return ok(c, { status: 'signed_out_elsewhere' });
  });

  router.delete('/sessions/:id', validateRequest('param', z.object({ id: z.uuid() })), async (c) => {
    if (!(await sessionService.endOne(c.get('session'), c.req.valid('param').id))) {
      throw notFound('That session has already ended.');
    }
    return ok(c, { status: 'signed_out' });
  });

  router.get('/saved', async (c) => ok(c, await reader.listSaved(c.get('session').user.id)));

  router.post('/saved', validateRequest('json', savedItemInputSchema), async (c) => {
    if (!(await reader.save(c.get('session').user.id, c.req.valid('json')))) {
      throw conflict('Your library is full. Remove something before saving more.', 'LIBRARY_FULL');
    }
    return ok(c, { status: 'saved' }, 201);
  });

  router.delete('/saved', async (c) => {
    await reader.clearSaved(c.get('session').user.id);
    return ok(c, { status: 'cleared' });
  });

  router.delete('/saved/:entityType/:slug', validateRequest('param', savedItemKeySchema), async (c) => {
    await reader.unsave(c.get('session').user.id, c.req.valid('param'));
    return ok(c, { status: 'removed' });
  });

  router.get('/history', async (c) => ok(c, await reader.listHistory(c.get('session').user.id)));

  router.post('/history', validateRequest('json', historyItemInputSchema), async (c) => {
    await reader.recordView(c.get('session').user.id, c.req.valid('json'));
    return ok(c, { status: 'recorded' }, 201);
  });

  router.delete('/history', async (c) => {
    await reader.clearHistory(c.get('session').user.id);
    return ok(c, { status: 'cleared' });
  });

  router.post('/guest-import', validateRequest('json', guestImportRequestSchema), async (c) => {
    const outcome = await reader.importGuest(c.get('session').user.id, c.req.valid('json'));
    if (outcome === 'full') {
      throw conflict('These items do not fit in your library. Remove something first.', 'LIBRARY_FULL');
    }
    return ok(c, { imported: outcome === 'added' });
  });

  return router;
}
