import type { Sql, Tx } from '../db/client';

export interface OutboxEntry {
  id: string;
  kind: string;
  /** The encrypted message, base64. Messages carry live links, so they are never stored readable. */
  sealed: string;
  attempts: number;
}

export interface NewOutboxEntry {
  kind: string;
  recipient: string;
  subject: string;
  sealed: string;
  /** Null for a message that waits as long as it takes. */
  lifetimeSeconds: number | null;
}

export type EmailOutboxRepository = ReturnType<typeof createEmailOutboxRepository>;

export function createEmailOutboxRepository(sql: Sql) {
  const entryColumns = sql`id, template_key AS kind, payload ->> 'sealed' AS sealed, attempts`;
  // A finished message is no longer needed in full.
  const erased = sql`payload = '{}'::jsonb, updated_at = now()`;

  return {
    /** Pass a transaction to save the email together with what it is about. Returns its id. */
    async add(entry: NewOutboxEntry, db: Sql | Tx = sql): Promise<string> {
      const [row] = await db<{ id: string }[]>`
        INSERT INTO public.email_outbox (template_key, recipient_email, subject, payload, expires_at)
        VALUES (${entry.kind}, ${entry.recipient}, ${entry.subject}, ${sql.json({ sealed: entry.sealed })},
          now() + make_interval(secs => ${entry.lifetimeSeconds}))
        RETURNING id`;
      if (!row) throw new Error('The email was not saved.');
      return row.id;
    },

    /**
     * Reserves due messages for `leaseSeconds`, so a crash only delays them. Links that expire go
     * first, then orders. The rest stops at about `waitingPerHour`, so weeks of messages do not leave
     * all at once when an email service is set up.
     */
    async claimDue(limit: number, leaseSeconds: number, waitingPerHour: number): Promise<OutboxEntry[]> {
      return sql<OutboxEntry[]>`
        UPDATE public.email_outbox SET attempts = attempts + 1, updated_at = now(),
          next_attempt_at = now() + make_interval(secs => ${leaseSeconds})
        WHERE id IN (
          SELECT id FROM public.email_outbox
          WHERE status = 'pending' AND next_attempt_at <= now()
            AND (expires_at IS NOT NULL OR starts_with(template_key, 'order_') OR ${waitingPerHour} > (
              SELECT count(*) FROM public.email_outbox
              WHERE status = 'sent' AND sent_at > now() - interval '1 hour'))
          ORDER BY expires_at NULLS LAST, starts_with(template_key, 'order_') DESC, next_attempt_at
          LIMIT ${limit} FOR UPDATE SKIP LOCKED)
        RETURNING ${entryColumns}`;
    },

    async markSent(id: string): Promise<void> {
      await sql`UPDATE public.email_outbox
        SET status = 'sent', sent_at = now(), last_error = NULL, ${erased} WHERE id = ${id}`;
    },

    async retryLater(id: string, delaySeconds: number, error: string): Promise<void> {
      await sql`UPDATE public.email_outbox SET last_error = ${error}, updated_at = now(),
        next_attempt_at = now() + make_interval(secs => ${delaySeconds}) WHERE id = ${id}`;
    },

    /** Tries again later without using up an attempt. */
    async defer(id: string, delaySeconds: number, reason: string): Promise<void> {
      await sql`UPDATE public.email_outbox SET last_error = ${reason}, updated_at = now(),
        attempts = attempts - 1, next_attempt_at = now() + make_interval(secs => ${delaySeconds})
        WHERE id = ${id}`;
    },

    async markFailed(id: string, error: string): Promise<void> {
      await sql`UPDATE public.email_outbox
        SET status = 'failed', last_error = ${error}, ${erased} WHERE id = ${id}`;
    },

    /** Their links no longer work, so they are not worth sending. */
    async abandonStale(): Promise<void> {
      await sql`UPDATE public.email_outbox SET status = 'failed', last_error = 'expired', ${erased}
        WHERE status = 'pending' AND expires_at <= now()`;
    },

    async countWaiting(kind: string, recipient: string, db: Sql | Tx = sql): Promise<number> {
      const [row] = await db<{ count: number }[]>`
        SELECT count(*)::int AS count FROM public.email_outbox
        WHERE status = 'pending' AND recipient_email = ${recipient} AND template_key = ${kind}`;
      return row?.count ?? 0;
    },

    /** Forgets who was emailed, along with newsletter requests whose link was in the email. */
    async removeFinished(afterDays: number): Promise<void> {
      await sql`DELETE FROM public.email_outbox
        WHERE status IN ('sent', 'failed') AND updated_at < now() - make_interval(days => ${afterDays})`;
    },

    async listPending(limit: number): Promise<OutboxEntry[]> {
      return sql<OutboxEntry[]>`
        SELECT ${entryColumns} FROM public.email_outbox
        WHERE status = 'pending' ORDER BY created_at DESC LIMIT ${limit}`;
    },
  };
}
