import type { Sql } from '../db/client';
import { assertDemoDatabase } from '../db/demoDatabase';
import { addAuditEntry } from './auditLog';

const RESET_DONE = 'demo.reset';

export type DemoRepository = ReturnType<typeof createDemoRepository>;

/** Data of demo mode. Never used on the live database. */
export function createDemoRepository(sql: Sql) {
  return {
    /** True until a reset has finished since the last 03:00 in India. */
    async isResetDue(): Promise<boolean> {
      const [row] = await sql<{ due: boolean }[]>`
        SELECT NOT EXISTS (
          SELECT 1 FROM public.audit_log WHERE action = ${RESET_DONE}
            AND created_at >= (date_trunc('day',
                now() AT TIME ZONE 'Asia/Kolkata' - interval '3 hours') + interval '3 hours')
              AT TIME ZONE 'Asia/Kolkata'
        ) AS due`;
      return row?.due ?? true;
    },

    /** Removes everything visitors made. The catalogue and the promo codes stay. */
    async clear(): Promise<void> {
      await sql.begin(async (tx) => {
        await assertDemoDatabase(tx);
        // No CASCADE: a new table that belongs here makes this fail instead of being emptied unseen.
        await tx`TRUNCATE public.users, public.user_roles, public.user_recovery_codes, public.sessions,
          public.sign_in_challenges, public.pending_registrations, public.password_reset_tokens,
          public.auth_throttles, public.saved_items, public.reading_history, public.guest_imports,
          public.orders, public.order_items, public.inquiries, public.newsletter_requests,
          public.newsletter_subscribers, public.reference_counters, public.email_outbox,
          public.audit_log`;
      });
    },

    /** Written last, so a reset that stopped halfway starts again. */
    async markReset(): Promise<void> {
      await addAuditEntry(sql, { action: RESET_DONE, entityType: 'demo', entityId: 'demo' });
    },

    async countUsers(): Promise<number> {
      const [row] = await sql<{ count: number }[]>`SELECT count(*)::int AS count FROM public.users`;
      return row?.count ?? 0;
    },

    async addUser(email: string, name: string, passwordHash: string): Promise<string> {
      const [row] = await sql<{ id: string }[]>`
        INSERT INTO public.users (email, name, password_hash)
        VALUES (${email}, ${name}, ${passwordHash}) RETURNING id`;
      if (!row) throw new Error('The demo account was not saved.');
      return row.id;
    },

    /** Makes a visitor staff, or a customer again. Two-factor counts as done: there is no phone. */
    async setStaff(userId: string, staff: boolean, twoFactorSecret: Buffer): Promise<void> {
      await sql.begin(async (tx) => {
        await tx`UPDATE public.users SET updated_at = now(),
          two_factor_secret = ${staff ? twoFactorSecret : null},
          two_factor_enabled_at = CASE WHEN ${staff} THEN now() END WHERE id = ${userId}`;
        await tx`DELETE FROM public.user_roles WHERE user_id = ${userId}`;
        if (staff) await tx`INSERT INTO public.user_roles (user_id, role) VALUES (${userId}, 'editor')`;
      });
    },

    async addSubscriber(email: string, subjectSlug: string | null, token: string): Promise<void> {
      await sql`INSERT INTO public.newsletter_subscribers (email, subject_slug, unsubscribe_token)
        VALUES (${email}, ${subjectSlug}, ${token})`;
    },
  };
}
