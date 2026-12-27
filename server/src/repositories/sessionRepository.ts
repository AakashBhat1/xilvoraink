import type { Sql } from '../db/client';

export interface SessionLifetime {
  idleSeconds: number;
  absoluteSeconds: number;
}

/** What was true of the account when the person proved who they are. */
export interface CheckedCredentials {
  userId: string;
  passwordHash: string;
  twoFactorEnabled: boolean;
}

export interface NewSession extends SessionLifetime {
  tokenHash: Buffer;
  checked: CheckedCredentials;
  remember: boolean;
  twoFactor: boolean;
  ip: string;
  userAgent: string;
}

export interface ActiveSession {
  id: string;
  userId: string;
  remember: boolean;
  twoFactor: boolean;
}

export interface SessionRow {
  id: string;
  userAgent: string;
  createdAt: Date;
  lastSeenAt: Date;
}

export type SessionRepository = ReturnType<typeof createSessionRepository>;

export function createSessionRepository(sql: Sql) {
  /**
   * The account, only while its password and two-factor setting are still the ones that were
   * checked. The lock makes a sign-in that overlaps a password reset wait and then find nothing.
   */
  const unchangedUser = (checked: CheckedCredentials) => sql`
    SELECT id FROM public.users
    WHERE id = ${checked.userId} AND password_hash = ${checked.passwordHash}
      AND (two_factor_enabled_at IS NOT NULL) = ${checked.twoFactorEnabled}
    FOR SHARE`;

  return {
    /** False when the account changed after its credentials were checked. */
    async create(session: NewSession): Promise<boolean> {
      const inserted = await sql`
        WITH checked AS (${unchangedUser(session.checked)})
        INSERT INTO public.sessions (token_hash, user_id, remember, two_factor_at, ip, user_agent,
          idle_expires_at, absolute_expires_at)
        SELECT ${session.tokenHash}::bytea, checked.id, ${session.remember}::boolean,
          CASE WHEN ${session.twoFactor}::boolean THEN now() END, ${session.ip}, ${session.userAgent},
          now() + make_interval(secs => ${session.idleSeconds}),
          now() + make_interval(secs => ${session.absoluteSeconds})
        FROM checked`;
      return inserted.count === 1;
    },

    async findActive(tokenHash: Buffer): Promise<ActiveSession | undefined> {
      const [session] = await sql<ActiveSession[]>`
        SELECT id, user_id AS "userId", remember, two_factor_at IS NOT NULL AS "twoFactor"
        FROM public.sessions
        WHERE token_hash = ${tokenHash} AND idle_expires_at > now() AND absolute_expires_at > now()`;
      return session;
    },

    /** Extends the idle limit. Writes at most once a minute per session. */
    async touch(id: string, idleSeconds: number): Promise<void> {
      await sql`
        UPDATE public.sessions SET last_seen_at = now(),
          idle_expires_at = now() + make_interval(secs => ${idleSeconds})
        WHERE id = ${id} AND last_seen_at < now() - interval '1 minute'`;
    },

    async endByToken(tokenHash: Buffer): Promise<string | undefined> {
      const [row] = await sql<{ userId: string }[]>`
        DELETE FROM public.sessions WHERE token_hash = ${tokenHash} RETURNING user_id AS "userId"`;
      return row?.userId;
    },

    async listForUser(userId: string): Promise<SessionRow[]> {
      return sql<SessionRow[]>`
        SELECT id, user_agent AS "userAgent", created_at AS "createdAt", last_seen_at AS "lastSeenAt"
        FROM public.sessions
        WHERE user_id = ${userId} AND idle_expires_at > now() AND absolute_expires_at > now()
        ORDER BY last_seen_at DESC`;
    },

    async endForUser(userId: string, sessionId: string): Promise<boolean> {
      const deleted = await sql`
        DELETE FROM public.sessions WHERE id = ${sessionId} AND user_id = ${userId}`;
      return deleted.count === 1;
    },

    async endOthers(userId: string, keepSessionId: string): Promise<void> {
      await sql`DELETE FROM public.sessions WHERE user_id = ${userId} AND id <> ${keepSessionId}`;
    },

    async addChallenge(
      tokenHash: Buffer,
      checked: CheckedCredentials,
      remember: boolean,
      ttlSeconds: number,
    ): Promise<boolean> {
      const inserted = await sql`
        WITH checked AS (${unchangedUser(checked)})
        INSERT INTO public.sign_in_challenges (token_hash, user_id, remember, expires_at)
        SELECT ${tokenHash}::bytea, checked.id, ${remember}::boolean,
          now() + make_interval(secs => ${ttlSeconds})
        FROM checked`;
      return inserted.count === 1;
    },

    async findChallenge(tokenHash: Buffer): Promise<{ userId: string; remember: boolean } | undefined> {
      const [row] = await sql<{ userId: string; remember: boolean }[]>`
        SELECT user_id AS "userId", remember FROM public.sign_in_challenges
        WHERE token_hash = ${tokenHash} AND expires_at > now()`;
      return row;
    },

    /** True for the one request that uses the challenge up. */
    async endChallenge(tokenHash: Buffer): Promise<boolean> {
      const deleted = await sql`DELETE FROM public.sign_in_challenges WHERE token_hash = ${tokenHash}`;
      return deleted.count === 1;
    },
  };
}
