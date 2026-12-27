import type { Subscriber } from '@xilvoraink/contracts';
import { inTransaction, type Sql, type Tx } from '../db/client';
import { likePattern } from './likePattern';
import type { Page } from './orderRepository';

export type NewsletterRepository = ReturnType<typeof createNewsletterRepository>;

export function createNewsletterRepository(sql: Sql) {
  /** Changes for one address wait in line; they touch two tables and could block each other. */
  const lockAddress = async (tx: Tx, email: string): Promise<void> => {
    await tx`SELECT pg_advisory_xact_lock(hashtextextended(${`newsletter ${email}`}, 0))`;
  };

  /** Also drops unused confirmation links, so an old one cannot subscribe the address again. */
  const forget = async (tx: Tx, email: string): Promise<void> => {
    await tx`DELETE FROM public.newsletter_subscribers WHERE email = ${email}`;
    await tx`DELETE FROM public.newsletter_requests WHERE email = ${email}`;
  };

  return {
    inTransaction: <T>(work: (tx: Tx) => Promise<T>): Promise<T> => inTransaction(sql, work),

    /** The name of a published discipline. */
    async findSubject(slug: string): Promise<string | undefined> {
      const [subject] = await sql<{ name: string }[]>`
        SELECT name FROM public.subjects WHERE slug = ${slug} AND status = 'published'`;
      return subject?.name;
    },

    /** A new request replaces those whose email has not left yet, so an address waits for one. */
    async dropUnsentRequests(tx: Tx, email: string): Promise<void> {
      await lockAddress(tx, email);
      await tx`DELETE FROM public.email_outbox WHERE status = 'pending' AND attempts = 0
        AND id IN (SELECT email_id FROM public.newsletter_requests WHERE email = ${email})`;
    },

    async addRequest(
      tx: Tx,
      request: { tokenHash: Buffer; email: string; subjectSlug: string | null; emailId: string },
    ): Promise<void> {
      await tx`
        INSERT INTO public.newsletter_requests (token_hash, email, subject_slug, email_id)
        VALUES (${request.tokenHash}, ${request.email}, ${request.subjectSlug}, ${request.emailId})`;
    },

    /** Uses up a link and subscribes its address. `isNew` is false for a changed choice. */
    async confirm(
      tx: Tx,
      tokenHash: Buffer,
      unsubscribeToken: string,
    ): Promise<{ email: string; isNew: boolean } | undefined> {
      const [found] = await tx<{ email: string }[]>`
        SELECT email FROM public.newsletter_requests WHERE token_hash = ${tokenHash}`;
      if (!found) return undefined;
      await lockAddress(tx, found.email);
      const [request] = await tx<{ email: string; subjectSlug: string | null }[]>`
        SELECT email, subject_slug AS "subjectSlug" FROM public.newsletter_requests
        WHERE token_hash = ${tokenHash}`;
      if (!request) return undefined;
      // Older links too, or opening one later would bring back an earlier choice.
      await tx`DELETE FROM public.newsletter_requests WHERE email = ${request.email} AND created_at <= (
        SELECT created_at FROM public.newsletter_requests WHERE token_hash = ${tokenHash})`;
      const [saved] = await tx<{ unsubscribeToken: string }[]>`
        INSERT INTO public.newsletter_subscribers (email, subject_slug, unsubscribe_token)
        VALUES (${request.email}, ${request.subjectSlug}, ${unsubscribeToken})
        ON CONFLICT (email) DO UPDATE SET subject_slug = excluded.subject_slug
        RETURNING unsubscribe_token AS "unsubscribeToken"`;
      return { email: request.email, isNew: saved?.unsubscribeToken === unsubscribeToken };
    },

    async unsubscribe(tx: Tx, unsubscribeToken: string): Promise<void> {
      const [subscriber] = await tx<{ email: string }[]>`
        SELECT email FROM public.newsletter_subscribers WHERE unsubscribe_token = ${unsubscribeToken}`;
      if (!subscriber) return;
      await lockAddress(tx, subscriber.email);
      await forget(tx, subscriber.email);
    },

    async remove(tx: Tx, id: string): Promise<boolean> {
      const [subscriber] = await tx<{ email: string }[]>`
        SELECT email FROM public.newsletter_subscribers WHERE id = ${id}`;
      if (!subscriber) return false;
      await lockAddress(tx, subscriber.email);
      await forget(tx, subscriber.email);
      return true;
    },

    async list(q: string, page: Page): Promise<{ subscribers: Subscriber[]; total: number }> {
      const matches = sql`(${q} = '' OR n.email ILIKE ${likePattern(q)})`;
      const [rows, [count]] = await Promise.all([
        sql<(Omit<Subscriber, 'confirmedAt'> & { confirmedAt: Date })[]>`
          SELECT n.id, n.email, s.name AS subject, n.confirmed_at AS "confirmedAt"
          FROM public.newsletter_subscribers n LEFT JOIN public.subjects s ON s.slug = n.subject_slug
          WHERE ${matches}
          ORDER BY n.confirmed_at DESC, n.id DESC LIMIT ${page.limit} OFFSET ${page.offset}`,
        sql<{ total: number }[]>`
          SELECT count(*)::int AS total FROM public.newsletter_subscribers n WHERE ${matches}`,
      ]);
      return {
        subscribers: rows.map((row) => ({ ...row, confirmedAt: row.confirmedAt.toISOString() })),
        total: count?.total ?? 0,
      };
    },

    async count(): Promise<number> {
      const [row] = await sql<{ count: number }[]>`
        SELECT count(*)::int AS count FROM public.newsletter_subscribers`;
      return row?.count ?? 0;
    },
  };
}
