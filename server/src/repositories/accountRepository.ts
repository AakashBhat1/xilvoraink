import type { UpdateProfileRequest, UserRole } from '@xilvoraink/contracts';
import type { Sql, Tx } from '../db/client';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  institution: string;
  orcid: string | null;
  occupation: UpdateProfileRequest['occupation'];
  passwordHash: string;
  twoFactorSecret: Buffer | null;
  twoFactorEnabled: boolean;
  roles: UserRole[];
}

export interface PendingRegistration {
  email: string;
  name: string;
  institution: string;
  passwordHash: string;
}

export interface NewPendingRegistration extends PendingRegistration {
  tokenHash: Buffer;
  ttlSeconds: number;
}

export interface AuditEntry {
  action: string;
  actorId?: string;
  targetUserId: string;
  ip?: string;
  details?: Record<string, string>;
}

export type AccountRepository = ReturnType<typeof createAccountRepository>;

export function createAccountRepository(sql: Sql) {
  const userColumns = sql`
    u.id, u.email, u.name, u.institution, u.orcid, u.occupation,
    u.password_hash AS "passwordHash",
    u.two_factor_secret AS "twoFactorSecret",
    u.two_factor_enabled_at IS NOT NULL AS "twoFactorEnabled",
    ARRAY(SELECT r.role FROM public.user_roles r WHERE r.user_id = u.id ORDER BY r.role) AS roles
  `;

  const endAllAccess = async (tx: Tx, userId: string): Promise<void> => {
    await tx`DELETE FROM public.sessions WHERE user_id = ${userId}`;
    await tx`DELETE FROM public.sign_in_challenges WHERE user_id = ${userId}`;
    await tx`DELETE FROM public.password_reset_tokens WHERE user_id = ${userId}`;
  };

  return {
    async findByEmail(email: string): Promise<UserRecord | undefined> {
      const [user] = await sql<UserRecord[]>`
        SELECT ${userColumns} FROM public.users u WHERE u.email = ${email}`;
      return user;
    },

    async findById(id: string): Promise<UserRecord | undefined> {
      const [user] = await sql<UserRecord[]>`
        SELECT ${userColumns} FROM public.users u WHERE u.id = ${id}`;
      return user;
    },

    async addPendingRegistration(pending: NewPendingRegistration): Promise<void> {
      await sql`
        INSERT INTO public.pending_registrations
          (token_hash, email, name, institution, password_hash, expires_at)
        VALUES (${pending.tokenHash}, ${pending.email}, ${pending.name}, ${pending.institution},
          ${pending.passwordHash}, now() + make_interval(secs => ${pending.ttlSeconds}))`;
    },

    async findPendingRegistration(tokenHash: Buffer): Promise<PendingRegistration | undefined> {
      const [pending] = await sql<PendingRegistration[]>`
        SELECT email, name, institution, password_hash AS "passwordHash"
        FROM public.pending_registrations
        WHERE token_hash = ${tokenHash} AND expires_at > now()`;
      return pending;
    },

    /** Turns a confirmed registration into an account. Undefined if the link was already used. */
    async activateRegistration(tokenHash: Buffer): Promise<string | undefined> {
      return sql.begin(async (tx) => {
        const [pending] = await tx<PendingRegistration[]>`
          DELETE FROM public.pending_registrations
          WHERE token_hash = ${tokenHash} AND expires_at > now()
          RETURNING email, name, institution, password_hash AS "passwordHash"`;
        if (!pending) return undefined;
        const [user] = await tx<{ id: string }[]>`
          INSERT INTO public.users (email, name, institution, password_hash)
          VALUES (${pending.email}, ${pending.name}, ${pending.institution}, ${pending.passwordHash})
          ON CONFLICT (email) DO NOTHING
          RETURNING id`;
        // Skips a link that is being confirmed right now: waiting for it would be a deadlock, and
        // that confirmation finds the account and ends without a result.
        await tx`
          DELETE FROM public.pending_registrations WHERE token_hash IN (
            SELECT token_hash FROM public.pending_registrations WHERE email = ${pending.email}
            FOR UPDATE SKIP LOCKED)`;
        return user?.id;
      });
    },

    async updateProfile(userId: string, profile: UpdateProfileRequest): Promise<void> {
      await sql`
        UPDATE public.users SET name = ${profile.name}, institution = ${profile.institution},
          orcid = ${profile.orcid || null}, occupation = ${profile.occupation}, updated_at = now()
        WHERE id = ${userId}`;
    },

    async addPasswordReset(tokenHash: Buffer, userId: string, ttlSeconds: number): Promise<void> {
      await sql`
        INSERT INTO public.password_reset_tokens (token_hash, user_id, expires_at)
        VALUES (${tokenHash}, ${userId}, now() + make_interval(secs => ${ttlSeconds}))`;
    },

    /** Uses up a reset link, sets the password and signs every device out. */
    async resetPassword(tokenHash: Buffer, passwordHash: string): Promise<string | undefined> {
      return sql.begin(async (tx) => {
        // The account first, so that two links for one account wait in line instead of deadlocking.
        await tx`
          SELECT id FROM public.users WHERE id = (
            SELECT user_id FROM public.password_reset_tokens WHERE token_hash = ${tokenHash})
          FOR NO KEY UPDATE`;
        const [reset] = await tx<{ userId: string }[]>`
          DELETE FROM public.password_reset_tokens
          WHERE token_hash = ${tokenHash} AND expires_at > now()
          RETURNING user_id AS "userId"`;
        if (!reset) return undefined;
        await tx`UPDATE public.users SET password_hash = ${passwordHash}, updated_at = now()
          WHERE id = ${reset.userId}`;
        await endAllAccess(tx, reset.userId);
        return reset.userId;
      });
    },

    /** Replaces the password only if it is still the one that was checked. Signs every device out. */
    async changePassword(userId: string, checkedHash: string, newHash: string): Promise<boolean> {
      return sql.begin(async (tx) => {
        const changed = await tx`
          UPDATE public.users SET password_hash = ${newHash}, updated_at = now()
          WHERE id = ${userId} AND password_hash = ${checkedHash}`;
        if (changed.count === 0) return false;
        await endAllAccess(tx, userId);
        return true;
      });
    },

    /** Stores a secret that is not active until a code confirms it. False if already enabled. */
    async startTwoFactorSetup(userId: string, sealedSecret: Buffer): Promise<boolean> {
      const updated = await sql`
        UPDATE public.users SET two_factor_secret = ${sealedSecret}, two_factor_last_step = NULL,
          updated_at = now()
        WHERE id = ${userId} AND two_factor_enabled_at IS NULL`;
      return updated.count === 1;
    },

    /** Activates exactly the secret that was checked, then signs every device out. */
    async enableTwoFactor(
      userId: string,
      checkedSecret: Buffer,
      step: number,
      recoveryHashes: readonly Buffer[],
    ): Promise<boolean> {
      return sql.begin(async (tx) => {
        const updated = await tx`
          UPDATE public.users SET two_factor_enabled_at = now(), two_factor_last_step = ${step},
            updated_at = now()
          WHERE id = ${userId} AND two_factor_enabled_at IS NULL
            AND two_factor_secret = ${checkedSecret}`;
        if (updated.count === 0) return false;
        await tx`DELETE FROM public.user_recovery_codes WHERE user_id = ${userId}`;
        await tx`INSERT INTO public.user_recovery_codes ${tx(
          recoveryHashes.map((code_hash) => ({ user_id: userId, code_hash })),
        )}`;
        await endAllAccess(tx, userId);
        return true;
      });
    },

    async disableTwoFactor(userId: string): Promise<void> {
      await sql.begin(async (tx) => {
        await tx`
          UPDATE public.users SET two_factor_enabled_at = NULL, two_factor_secret = NULL,
            two_factor_last_step = NULL, updated_at = now()
          WHERE id = ${userId}`;
        await tx`DELETE FROM public.user_recovery_codes WHERE user_id = ${userId}`;
        await endAllAccess(tx, userId);
      });
    },

    /** Accepts a time step once, and never one older than the last accepted. */
    async claimTwoFactorStep(userId: string, step: number): Promise<boolean> {
      const updated = await sql`
        UPDATE public.users SET two_factor_last_step = ${step}
        WHERE id = ${userId} AND (two_factor_last_step IS NULL OR two_factor_last_step < ${step})`;
      return updated.count === 1;
    },

    async useRecoveryCode(userId: string, codeHash: Buffer): Promise<boolean> {
      const updated = await sql`
        UPDATE public.user_recovery_codes SET used_at = now()
        WHERE user_id = ${userId} AND code_hash = ${codeHash} AND used_at IS NULL`;
      return updated.count === 1;
    },

    /** Creates a confirmed account, or returns the existing one. For the command line only. */
    async ensureUser(email: string, name: string, passwordHash: string): Promise<{ id: string; created: boolean }> {
      const [created] = await sql<{ id: string }[]>`
        INSERT INTO public.users (email, name, password_hash)
        VALUES (${email}, ${name}, ${passwordHash})
        ON CONFLICT (email) DO NOTHING RETURNING id`;
      if (created) return { id: created.id, created: true };
      const [existing] = await sql<{ id: string }[]>`SELECT id FROM public.users WHERE email = ${email}`;
      if (!existing) throw new Error('The account disappeared while it was being created.');
      return { id: existing.id, created: false };
    },

    /** Role changes sign the person out, so staff session limits apply from the next sign-in. */
    async setRole(userId: string, role: UserRole, granted: boolean): Promise<void> {
      await sql.begin(async (tx) => {
        if (granted) {
          await tx`INSERT INTO public.user_roles (user_id, role) VALUES (${userId}, ${role})
            ON CONFLICT DO NOTHING`;
        } else {
          await tx`DELETE FROM public.user_roles WHERE user_id = ${userId} AND role = ${role}`;
        }
        await tx`DELETE FROM public.sessions WHERE user_id = ${userId}`;
      });
    },

    async audit(entry: AuditEntry): Promise<void> {
      await sql`
        INSERT INTO public.audit_log (action, actor_user_id, entity_type, entity_id, ip_address, metadata)
        VALUES (${entry.action}, ${entry.actorId ?? null}, 'user', ${entry.targetUserId},
          ${entry.ip ?? null}, ${sql.json(entry.details ?? {})})`;
    },

    /** Counts one attempt and returns how many were made in the current window. */
    async takeAttempt(key: Buffer, windowSeconds: number): Promise<number> {
      const [row] = await sql<{ attempts: number }[]>`
        INSERT INTO public.auth_throttles AS t (key, attempts, window_ends_at)
        VALUES (${key}, 1, now() + make_interval(secs => ${windowSeconds}))
        ON CONFLICT (key) DO UPDATE SET
          attempts = CASE WHEN t.window_ends_at <= now() THEN 1 ELSE t.attempts + 1 END,
          window_ends_at = CASE WHEN t.window_ends_at <= now()
            THEN excluded.window_ends_at ELSE t.window_ends_at END
        RETURNING attempts`;
      return row?.attempts ?? Infinity;
    },

    async clearAttempts(key: Buffer): Promise<void> {
      await sql`DELETE FROM public.auth_throttles WHERE key = ${key}`;
    },

    async removeExpired(): Promise<void> {
      await sql`DELETE FROM public.pending_registrations WHERE expires_at <= now()`;
      await sql`DELETE FROM public.password_reset_tokens WHERE expires_at <= now()`;
      await sql`DELETE FROM public.sign_in_challenges WHERE expires_at <= now()`;
      await sql`DELETE FROM public.auth_throttles WHERE window_ends_at <= now()`;
      await sql`DELETE FROM public.sessions WHERE idle_expires_at <= now() OR absolute_expires_at <= now()`;
    },
  };
}
