import {
  demoSignInRequestSchema,
  forgotPasswordRequestSchema,
  registerRequestSchema,
  resetPasswordRequestSchema,
  signInRequestSchema,
  twoFactorCodeRequestSchema,
  verifyEmailRequestSchema,
  type SessionState,
  type SignInResult,
} from '@xilvoraink/contracts';
import { Hono, type Context, type MiddlewareHandler } from 'hono';
import { ok } from '../http/envelope';
import { unauthorized } from '../http/errors';
import { validateRequest } from '../http/validate';
import { createRateLimiter } from '../middleware/rateLimit';
import { clientInfo, type AuthCookies, type SessionVariables } from '../middleware/session';
import type { AccountService } from '../services/accountService';
import type { DemoService } from '../services/demoService';
import type { SessionService, StartedSession } from '../services/sessionService';
import type { TwoFactorService } from '../services/twoFactorService';

const MINUTE_MS = 60_000;
const MAX_NEW_VISITORS_PER_DAY = 50;

export interface AuthRoutesDeps {
  accountService: AccountService;
  sessionService: SessionService;
  twoFactorService: TwoFactorService;
  cookies: AuthCookies;
  /** What every page needs to know about this server. */
  site: Omit<SessionState, 'account'>;
  /** Present only in demo mode. */
  demoService?: DemoService;
}

export function createAuthRoutes(deps: AuthRoutesDeps): Hono<{ Variables: SessionVariables }> {
  const { accountService, sessionService, twoFactorService, cookies, demoService } = deps;
  const router = new Hono<{ Variables: SessionVariables }>();

  // Per visitor. Limits per account live in the services and also hold across addresses.
  const limitTo = (keyPrefix: string, limit: number, minutes: number) =>
    createRateLimiter({ keyPrefix, limit, windowMs: minutes * MINUTE_MS }).middleware;
  const signInLimit = limitTo('sign-in', 30, 5);
  const emailLimit = limitTo('account-email', 20, 60);
  const linkLimit = limitTo('account-link', 30, 15);

  /** Replaces whatever session this browser had, so a session id never survives a sign-in. */
  const signInBrowser = async (c: Context, session: StartedSession): Promise<void> => {
    const previous = cookies.readSession(c);
    if (previous) await sessionService.end(previous);
    cookies.clearChallenge(c);
    cookies.writeSession(c, session);
  };

  router.get('/session', (c) => {
    const state: SessionState = {
      account: c.get('session')?.account ?? null,
      ...deps.site,
    };
    return ok(c, state);
  });

  router.post('/register', emailLimit, validateRequest('json', registerRequestSchema), async (c) => {
    await accountService.register(c.req.valid('json'));
    return ok(c, { status: 'check_email' }, 202);
  });

  router.post('/verify-email', linkLimit, validateRequest('json', verifyEmailRequestSchema), async (c) => {
    const { token, password } = c.req.valid('json');
    const session = await accountService.verifyEmail(token, password, clientInfo(c));
    await signInBrowser(c, session);
    return ok<SignInResult>(c, { status: 'signed_in', account: session.account }, 201);
  });

  router.post('/sign-in', signInLimit, validateRequest('json', signInRequestSchema), async (c) => {
    const outcome = await accountService.signIn(c.req.valid('json'), clientInfo(c));
    if (outcome.kind === 'two_factor_required') {
      cookies.writeChallenge(c, outcome.challengeToken, outcome.maxAgeSeconds);
      return ok<SignInResult>(c, { status: 'two_factor_required' });
    }
    await signInBrowser(c, outcome.session);
    return ok<SignInResult>(c, { status: 'signed_in', account: outcome.session.account });
  });

  router.post('/two-factor', signInLimit, validateRequest('json', twoFactorCodeRequestSchema), async (c) => {
    const challenge = cookies.readChallenge(c);
    if (!challenge) {
      throw unauthorized('That took too long. Please enter your password again.', 'SIGN_IN_EXPIRED');
    }
    const { code } = c.req.valid('json');
    const session = await twoFactorService.completeSignIn(challenge, code, clientInfo(c));
    await signInBrowser(c, session);
    return ok<SignInResult>(c, { status: 'signed_in', account: session.account });
  });

  if (demoService) {
    const demoLimit = limitTo('demo-sign-in', 100, 15);
    const visitorLimit = limitTo('demo-visitor', MAX_NEW_VISITORS_PER_DAY, 24 * 60);
    // Changing sides is free; only a new account counts, so one address cannot use up the demo.
    const newVisitorLimit: MiddlewareHandler<{ Variables: SessionVariables }> = (c, next) =>
      c.get('session') ? next() : visitorLimit(c, next);
    router.post('/demo', demoLimit, newVisitorLimit, validateRequest('json', demoSignInRequestSchema), async (c) => {
      const { role } = c.req.valid('json');
      const session = await demoService.signIn(role, c.get('session')?.user, clientInfo(c));
      await signInBrowser(c, session);
      return ok<SignInResult>(c, { status: 'signed_in', account: session.account });
    });
  }

  router.post('/sign-out', async (c) => {
    const token = cookies.readSession(c);
    if (token) await sessionService.end(token);
    cookies.clearSession(c);
    cookies.clearChallenge(c);
    return ok(c, { status: 'signed_out' });
  });

  router.post('/forgot-password', emailLimit, validateRequest('json', forgotPasswordRequestSchema), async (c) => {
    await accountService.forgotPassword(c.req.valid('json').email);
    return ok(c, { status: 'check_email' }, 202);
  });

  router.post('/reset-password', linkLimit, validateRequest('json', resetPasswordRequestSchema), async (c) => {
    const { token, password } = c.req.valid('json');
    await accountService.resetPassword(token, password, clientInfo(c));
    cookies.clearSession(c);
    return ok(c, { status: 'password_reset' });
  });

  return router;
}
