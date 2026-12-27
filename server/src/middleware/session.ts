import type { Context, MiddlewareHandler } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { AppError, forbidden, unauthorized } from '../http/errors';
import {
  isStaff,
  type ClientInfo,
  type CurrentSession,
  type SessionService,
  type StartedSession,
} from '../services/sessionService';
import { resolveClientIp } from './rateLimit';

export interface SessionVariables {
  session: CurrentSession | undefined;
}

export interface SignedInVariables {
  session: CurrentSession;
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Sent by the website so a tab left open by one person cannot write into another's account. */
export const ACCOUNT_HEADER = 'X-Account-Id';

export interface AuthCookies {
  readSession(c: Context): string | undefined;
  writeSession(c: Context, session: StartedSession): void;
  clearSession(c: Context): void;
  readChallenge(c: Context): string | undefined;
  writeChallenge(c: Context, token: string, maxAgeSeconds: number): void;
  clearChallenge(c: Context): void;
}

/** `__Host-` cookies cannot be set or read by other ideasfreshly.store sites. */
export function createAuthCookies(secure: boolean): AuthCookies {
  const prefix = secure ? '__Host-' : '';
  const sessionName = `${prefix}xilvora_session`;
  const challengeName = `${prefix}xilvora_sign_in`;
  const write = (c: Context, name: string, value: string, maxAge?: number): void =>
    setCookie(c, name, value, {
      httpOnly: true,
      secure,
      sameSite: 'Lax',
      path: '/',
      ...(maxAge === undefined ? {} : { maxAge }),
    });
  return {
    readSession: (c) => getCookie(c, sessionName),
    writeSession: (c, session) => write(c, sessionName, session.token, session.maxAgeSeconds),
    clearSession: (c) => write(c, sessionName, '', 0),
    readChallenge: (c) => getCookie(c, challengeName),
    writeChallenge: (c, token, maxAgeSeconds) => write(c, challengeName, token, maxAgeSeconds),
    clearChallenge: (c) => write(c, challengeName, '', 0),
  };
}

export function clientInfo(c: Context): ClientInfo {
  return { ip: resolveClientIp(c), userAgent: c.req.header('user-agent') ?? '' };
}

export function createSessionLoader(
  sessionService: SessionService,
  cookies: AuthCookies,
): MiddlewareHandler<{ Variables: SessionVariables }> {
  return createMiddleware<{ Variables: SessionVariables }>(async (c, next) => {
    const token = cookies.readSession(c);
    c.set('session', token ? await sessionService.resolve(token) : undefined);
    await next();
  });
}

export const requireSession = createMiddleware<{ Variables: SignedInVariables }>(async (c, next) => {
  const session = c.get('session') as CurrentSession | undefined;
  if (!session) {
    throw unauthorized('Please sign in to continue.', 'SIGN_IN_REQUIRED');
  }
  const expected = c.req.header(ACCOUNT_HEADER);
  if (!SAFE_METHODS.has(c.req.method) && expected && expected !== session.user.id) {
    throw new AppError({
      status: 409,
      code: 'ACCOUNT_CHANGED',
      message: 'A different account is now signed in. Reload the page to continue.',
    });
  }
  await next();
});

export const requireStaff = createMiddleware<{ Variables: SignedInVariables }>(async (c, next) => {
  const { account } = c.get('session');
  if (!isStaff(account.roles)) {
    throw forbidden('This area is for Xilvora Ink staff.', 'STAFF_ONLY');
  }
  if (!account.staffAccess) {
    throw forbidden('Turn on two-factor sign-in to open the staff area.', 'TWO_FACTOR_REQUIRED');
  }
  await next();
});
