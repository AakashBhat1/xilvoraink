import { STAFF_ROLES, type Account, type SessionSummary, type UserRole } from '@xilvoraink/contracts';
import { hashToken, issueToken } from '../auth/crypto';
import { unauthorized } from '../http/errors';
import type { AccountRepository, UserRecord } from '../repositories/accountRepository';
import type {
  CheckedCredentials,
  SessionLifetime,
  SessionRepository,
} from '../repositories/sessionRepository';

const HOUR = 3_600;
const DAY = 24 * HOUR;
const REMEMBERED: SessionLifetime = { idleSeconds: 14 * DAY, absoluteSeconds: 30 * DAY };
const STANDARD: SessionLifetime = { idleSeconds: 8 * HOUR, absoluteSeconds: DAY };
const STAFF: SessionLifetime = { idleSeconds: HOUR, absoluteSeconds: 12 * HOUR };
const MAX_USER_AGENT_LENGTH = 300;

export interface ClientInfo {
  ip: string;
  userAgent: string;
}

export interface CurrentSession {
  id: string;
  remember: boolean;
  twoFactor: boolean;
  user: UserRecord;
  account: Account;
}

export interface StartedSession {
  token: string;
  account: Account;
  /** Seconds the cookie may live; absent for a cookie that ends with the browser. */
  maxAgeSeconds?: number;
}

export function isStaff(roles: readonly UserRole[]): boolean {
  return roles.some((role) => (STAFF_ROLES as readonly UserRole[]).includes(role));
}

export function toAccount(user: UserRecord, twoFactorSession: boolean): Account {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    institution: user.institution,
    orcid: user.orcid ?? '',
    occupation: user.occupation,
    roles: user.roles,
    twoFactorEnabled: user.twoFactorEnabled,
    staffAccess: isStaff(user.roles) && user.twoFactorEnabled && twoFactorSession,
  };
}

export function checkedCredentials(user: UserRecord): CheckedCredentials {
  return {
    userId: user.id,
    passwordHash: user.passwordHash,
    twoFactorEnabled: user.twoFactorEnabled,
  };
}

function lifetimeFor(user: UserRecord, remember: boolean): SessionLifetime {
  if (isStaff(user.roles)) return STAFF;
  return remember ? REMEMBERED : STANDARD;
}

export type SessionService = ReturnType<typeof createSessionService>;

export function createSessionService(deps: {
  accounts: AccountRepository;
  sessions: SessionRepository;
}) {
  const { accounts, sessions } = deps;
  return {
    /**
     * Signs in `user`, exactly as they were when their credentials were checked. Refused when the
     * password or two-factor setting has changed since.
     */
    async start(
      user: UserRecord,
      options: { remember: boolean; twoFactor: boolean; client: ClientInfo },
    ): Promise<StartedSession> {
      const { remember, twoFactor, client } = options;
      const { token, hash } = issueToken();
      const lifetime = lifetimeFor(user, remember);
      const created = await sessions.create({
        ...lifetime,
        tokenHash: hash,
        checked: checkedCredentials(user),
        remember,
        twoFactor,
        ip: client.ip,
        userAgent: client.userAgent.slice(0, MAX_USER_AGENT_LENGTH),
      });
      if (!created) {
        throw unauthorized('Your account was just changed. Please sign in again.', 'SIGN_IN_AGAIN');
      }
      return {
        token,
        account: toAccount(user, twoFactor),
        ...(remember ? { maxAgeSeconds: lifetime.absoluteSeconds } : {}),
      };
    },

    async resolve(token: string): Promise<CurrentSession | undefined> {
      const session = await sessions.findActive(hashToken(token));
      if (!session) return undefined;
      const user = await accounts.findById(session.userId);
      if (!user) return undefined;
      await sessions.touch(session.id, lifetimeFor(user, session.remember).idleSeconds);
      return {
        id: session.id,
        remember: session.remember,
        twoFactor: session.twoFactor,
        user,
        account: toAccount(user, session.twoFactor),
      };
    },

    async end(token: string): Promise<string | undefined> {
      return sessions.endByToken(hashToken(token));
    },

    async list(current: CurrentSession): Promise<SessionSummary[]> {
      const rows = await sessions.listForUser(current.user.id);
      return rows.map((row) => ({
        id: row.id,
        current: row.id === current.id,
        userAgent: row.userAgent,
        createdAt: row.createdAt.toISOString(),
        lastSeenAt: row.lastSeenAt.toISOString(),
      }));
    },

    endOne: (current: CurrentSession, sessionId: string): Promise<boolean> =>
      sessions.endForUser(current.user.id, sessionId),

    endOthers: (current: CurrentSession): Promise<void> =>
      sessions.endOthers(current.user.id, current.id),
  };
}
