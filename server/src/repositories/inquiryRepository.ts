import type { InboxQuery, Inquiry, InquiryKind } from '@xilvoraink/contracts';
import { inTransaction, type Sql, type Tx } from '../db/client';
import { likePattern } from './likePattern';
import type { Page } from './orderRepository';

export interface NewInquiry {
  kind: InquiryKind;
  reference: string;
  idempotencyKey: string;
  requestHash: Buffer;
  name: string;
  email: string;
  organisation: string;
  topic: string;
  subject: string;
  message: string;
}

export interface StoredReceipt {
  reference: string;
  receivedAt: Date;
  requestHash: Buffer;
}

type InquiryRow = Omit<Inquiry, 'receivedAt' | 'handledAt'> & { receivedAt: Date; handledAt: Date | null };

export type InquiryRepository = ReturnType<typeof createInquiryRepository>;

/** Messages sent through the contact and library forms. */
export function createInquiryRepository(sql: Sql) {
  return {
    inTransaction: <T>(work: (tx: Tx) => Promise<T>): Promise<T> => inTransaction(sql, work),

    /** Makes a repeated request wait for the first one instead of saving a second message. */
    async lockKey(tx: Tx, idempotencyKey: string): Promise<void> {
      await tx`SELECT pg_advisory_xact_lock(hashtextextended(${idempotencyKey}, 0))`;
    },

    async findReceipt(idempotencyKey: string, db: Sql | Tx = sql): Promise<StoredReceipt | undefined> {
      const [row] = await db<StoredReceipt[]>`
        SELECT reference, received_at AS "receivedAt", request_hash AS "requestHash"
        FROM public.inquiries WHERE idempotency_key = ${idempotencyKey}`;
      return row;
    },

    async add(tx: Tx, inquiry: NewInquiry): Promise<StoredReceipt> {
      const [row] = await tx<StoredReceipt[]>`
        INSERT INTO public.inquiries (kind, reference, idempotency_key, request_hash, name, email,
          organisation, topic, subject, message)
        VALUES (${inquiry.kind}, ${inquiry.reference}, ${inquiry.idempotencyKey},
          ${inquiry.requestHash}, ${inquiry.name}, ${inquiry.email}, ${inquiry.organisation},
          ${inquiry.topic}, ${inquiry.subject}, ${inquiry.message})
        RETURNING reference, received_at AS "receivedAt", request_hash AS "requestHash"`;
      if (!row) throw new Error('The message was not saved.');
      return row;
    },

    async list(
      kind: InquiryKind,
      { state, q }: Pick<InboxQuery, 'state' | 'q'>,
      page: Page,
    ): Promise<{ inquiries: Inquiry[]; total: number }> {
      const pattern = likePattern(q);
      const matches = sql`kind = ${kind}
        AND (${state} = 'all' OR (handled_at IS NOT NULL) = (${state} = 'handled'))
        AND (${q} = '' OR reference ILIKE ${pattern} OR email ILIKE ${pattern}
          OR name ILIKE ${pattern} OR subject ILIKE ${pattern})`;
      const [rows, [count]] = await Promise.all([
        sql<InquiryRow[]>`
          SELECT id, kind, reference, name, email, organisation, topic, subject, message,
            received_at AS "receivedAt", handled_at AS "handledAt"
          FROM public.inquiries WHERE ${matches}
          ORDER BY received_at DESC, id DESC LIMIT ${page.limit} OFFSET ${page.offset}`,
        sql<{ total: number }[]>`SELECT count(*)::int AS total FROM public.inquiries WHERE ${matches}`,
      ]);
      return {
        inquiries: rows.map((row) => ({
          ...row,
          receivedAt: row.receivedAt.toISOString(),
          handledAt: row.handledAt?.toISOString() ?? null,
        })),
        total: count?.total ?? 0,
      };
    },

    async setHandled(tx: Tx, id: string, handled: boolean): Promise<boolean> {
      const updated = await tx`
        UPDATE public.inquiries SET handled_at = CASE WHEN ${handled} THEN coalesce(handled_at, now()) END
        WHERE id = ${id}`;
      return updated.count === 1;
    },

    async countOpen(): Promise<Record<InquiryKind, number>> {
      const [row] = await sql<Record<InquiryKind, number>[]>`
        SELECT count(*) FILTER (WHERE kind = 'contact')::int AS contact,
          count(*) FILTER (WHERE kind = 'library')::int AS library
        FROM public.inquiries WHERE handled_at IS NULL`;
      return { contact: row?.contact ?? 0, library: row?.library ?? 0 };
    },
  };
}
