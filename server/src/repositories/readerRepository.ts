import {
  MAX_HISTORY_ITEMS,
  MAX_SAVED_ITEMS,
  type GuestImportRequest,
  type HistoryItem,
  type HistoryItemInput,
  type SavedItem,
  type SavedItemInput,
  type SavedItemKey,
} from '@xilvoraink/contracts';
import type { Sql, Tx } from '../db/client';

export type ReaderRepository = ReturnType<typeof createReaderRepository>;

/** Saved items and reading history. Every query is limited to one user. */
export function createReaderRepository(sql: Sql) {
  const trimHistory = async (db: Sql | Tx, userId: string): Promise<void> => {
    await db`
      DELETE FROM public.reading_history h USING (
        SELECT entity_type, slug FROM public.reading_history WHERE user_id = ${userId}
        ORDER BY viewed_at DESC, slug OFFSET ${MAX_HISTORY_ITEMS}) old
      WHERE h.user_id = ${userId} AND h.entity_type = old.entity_type AND h.slug = old.slug`;
  };

  return {
    async listSaved(userId: string): Promise<SavedItem[]> {
      const rows = await sql<{ item: SavedItemInput; savedAt: Date }[]>`
        SELECT item, saved_at AS "savedAt" FROM public.saved_items
        WHERE user_id = ${userId} ORDER BY saved_at DESC, slug`;
      return rows.map(({ item, savedAt }) => ({ ...item, savedAt: savedAt.toISOString() }));
    },

    /** False when the account already holds the maximum number of other items. */
    async save(userId: string, item: SavedItemInput): Promise<boolean> {
      const inserted = await sql`
        INSERT INTO public.saved_items (user_id, entity_type, slug, item)
        SELECT ${userId}, ${item.entityType}, ${item.slug}, ${sql.json({ ...item })}
        WHERE (SELECT count(*) FROM public.saved_items WHERE user_id = ${userId}
          AND (entity_type, slug) <> (${item.entityType}, ${item.slug})) < ${MAX_SAVED_ITEMS}
        ON CONFLICT (user_id, entity_type, slug) DO UPDATE SET item = excluded.item`;
      return inserted.count === 1;
    },

    async unsave(userId: string, key: SavedItemKey): Promise<void> {
      await sql`DELETE FROM public.saved_items
        WHERE user_id = ${userId} AND entity_type = ${key.entityType} AND slug = ${key.slug}`;
    },

    async clearSaved(userId: string): Promise<void> {
      await sql`DELETE FROM public.saved_items WHERE user_id = ${userId}`;
    },

    async listHistory(userId: string): Promise<HistoryItem[]> {
      const rows = await sql<{ item: HistoryItemInput; viewedAt: Date }[]>`
        SELECT item, viewed_at AS "viewedAt" FROM public.reading_history
        WHERE user_id = ${userId} ORDER BY viewed_at DESC, slug LIMIT ${MAX_HISTORY_ITEMS}`;
      return rows.map(({ item, viewedAt }) => ({ ...item, viewedAt: viewedAt.toISOString() }));
    },

    async recordView(userId: string, item: HistoryItemInput): Promise<void> {
      await sql`
        INSERT INTO public.reading_history (user_id, entity_type, slug, item)
        VALUES (${userId}, ${item.entityType}, ${item.slug}, ${sql.json({ ...item })})
        ON CONFLICT (user_id, entity_type, slug) DO UPDATE
          SET item = excluded.item, viewed_at = now()`;
      await trimHistory(sql, userId);
    },

    async clearHistory(userId: string): Promise<void> {
      await sql`DELETE FROM public.reading_history WHERE user_id = ${userId}`;
    },

    /**
     * Adds one browser's guest data once. `used` when that already happened; `full` when it does
     * not fit, and then nothing is added.
     */
    async importGuest(userId: string, guest: GuestImportRequest): Promise<'added' | 'used' | 'full'> {
      return sql.begin(async (tx) => {
        // One import at a time per account, so two browsers can neither deadlock nor pass the limit.
        await tx`SELECT id FROM public.users WHERE id = ${userId} FOR NO KEY UPDATE`;
        const [room] = await tx<{ fits: boolean }[]>`
          SELECT count(*) <= ${MAX_SAVED_ITEMS} AS fits FROM (
            SELECT entity_type, slug FROM public.saved_items WHERE user_id = ${userId}
            UNION
            SELECT i ->> 'entityType', i ->> 'slug'
            FROM jsonb_array_elements(${tx.json(guest.savedItems)}::jsonb) i) combined`;
        if (!room?.fits) return 'full';
        const claimed = await tx`
          INSERT INTO public.guest_imports (guest_id, user_id) VALUES (${guest.guestId}, ${userId})
          ON CONFLICT DO NOTHING`;
        if (claimed.count === 0) return 'used';
        await tx`
          INSERT INTO public.saved_items (user_id, entity_type, slug, item)
          SELECT ${userId}, i.item ->> 'entityType', i.item ->> 'slug', i.item
          FROM jsonb_array_elements(${tx.json(guest.savedItems)}::jsonb) WITH ORDINALITY AS i(item, n)
          ORDER BY i.n
          ON CONFLICT DO NOTHING`;
        await tx`
          INSERT INTO public.reading_history (user_id, entity_type, slug, item, viewed_at)
          SELECT ${userId}, i.item ->> 'entityType', i.item ->> 'slug', i.item,
            now() - make_interval(secs => i.n)
          FROM jsonb_array_elements(${tx.json(guest.history)}::jsonb) WITH ORDINALITY AS i(item, n)
          ON CONFLICT DO NOTHING`;
        await trimHistory(tx, userId);
        return 'added';
      });
    },
  };
}
