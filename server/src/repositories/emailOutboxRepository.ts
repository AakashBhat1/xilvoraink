import type { Sql } from '../db/client';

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
}

export type EmailOutboxRepository = ReturnType<typeof createEmailOutboxRepository>;

export function createEmailOutboxRepository(sql: Sql) {
  const entryColumns = sql`id, template_key AS kind, payload ->> 'sealed' AS sealed, attempts`;
  // A finished message is no longer needed in full.
  const erased = sql`payload = '{}'::jsonb, updated_at = now()`;

  return {
    async add(entry: NewOutboxEntry): Promise<void> {
      await sql`
        INSERT INTO public.email_outbox (template_key, recipient_email, subject, payload)
        VALUES (${entry.kind}, ${entry.recipient}, ${entry.subject}, ${sql.json({ sealed: entry.sealed })})`;
    },

    /** Reserves due messages for `leaseSeconds`, so a crash only delays them. */
    async claimDue(limit: number, leaseSeconds: number): Promise<OutboxEntry[]> {
      return sql<OutboxEntry[]>`
        UPDATE public.email_outbox SET attempts = attempts + 1, updated_at = now(),
          next_attempt_at = now() + make_interval(secs => ${leaseSeconds})
        WHERE id IN (
          SELECT id FROM public.email_outbox
          WHERE status = 'pending' AND next_attempt_at <= now()
          ORDER BY next_attempt_at LIMIT ${limit} FOR UPDATE SKIP LOCKED)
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

    /** Links in day-old messages no longer work, so those are not worth sending. */
    async abandonStale(): Promise<void> {
      await sql`UPDATE public.email_outbox SET status = 'failed', last_error = 'expired', ${erased}
        WHERE status = 'pending' AND created_at < now() - interval '1 day'`;
    },

    async listPending(limit: number): Promise<OutboxEntry[]> {
      return sql<OutboxEntry[]>`
        SELECT ${entryColumns} FROM public.email_outbox
        WHERE status = 'pending' ORDER BY created_at DESC LIMIT ${limit}`;
    },
  };
}
