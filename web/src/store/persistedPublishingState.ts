import { MAX_HISTORY_ITEMS, MAX_SAVED_ITEMS, historyItemSchema, savedItemSchema } from '@xilvoraink/contracts';
import { z } from 'zod';
import type { PublishingStoreState } from './usePublishingStore';

export const MAX_CART_QUANTITY = 99;

const cartItemSchema = z.object({
  bookSlug: z.string(),
  title: z.string(),
  authorsLabel: z.string(),
  sampleIsbn: z.string(),
  format: z.enum(['Hardcover', 'Paperback', 'eBook (PDF/ePub)']),
  samplePriceUsd: z.number().nonnegative(),
  quantity: z
    .number()
    .int()
    .min(1)
    .transform((quantity) => Math.min(quantity, MAX_CART_QUANTITY)),
});

/** Keeps the entries that are valid, so one damaged entry does not cost the visitor the rest. */
const listOf = <T extends z.ZodType>(schema: T, max: number) =>
  // Optional: without it one missing list would make the whole stored state unreadable.
  z.unknown().optional().transform((value): z.output<T>[] =>
    (Array.isArray(value) ? value : [])
      .flatMap((entry) => {
        const parsed = schema.safeParse(entry);
        return parsed.success ? [parsed.data] : [];
      })
      .slice(0, max),
  );

const orderSchema = z.looseObject({
  id: z.string(),
  placedAt: z.string(),
  subtotalUsd: z.number(),
  discountUsd: z.number(),
  totalUsd: z.number(),
  items: z.array(cartItemSchema),
});
const manuscriptSchema = z.looseObject({
  id: z.string(),
  manuscriptTitle: z.string(),
  submittedDate: z.string(),
  keywords: z.array(z.string()),
});

const persistedSchema = z.object({
  readingPrefs: z
    .object({ textSize: z.enum(['standard', 'large']), dyslexiaFriendly: z.boolean() })
    .optional()
    .catch(undefined),
  cookiePreferences: z
    .object({
      essential: z.literal(true),
      analyticsDemo: z.boolean(),
      personalizationDemo: z.boolean(),
      updatedAt: z.string(),
    })
    .nullable()
    .catch(null),
  guestId: z.uuid().optional().catch(undefined),
  personalDataId: z.string().catch(''),
  ownerId: z.string().nullable().catch(null),
  savedArticles: listOf(savedItemSchema, MAX_SAVED_ITEMS),
  recentlyViewed: listOf(historyItemSchema, MAX_HISTORY_ITEMS),
  searchHistory: listOf(z.string(), 10),
  demoCart: listOf(cartItemSchema, 100),
  promoCode: z.string().catch(''),
  orders: listOf(orderSchema, 200),
  submissionDraft: z.looseObject({ updatedAt: z.string() }).nullable().catch(null),
  submittedManuscripts: listOf(manuscriptSchema, 200).optional(),
});

/**
 * Reads what this browser stored. Damaged parts are dropped, because one bad value would
 * otherwise stop every page from opening.
 */
export function readPersistedState(stored: unknown): Partial<PublishingStoreState> {
  const parsed = persistedSchema.safeParse(stored);
  if (!parsed.success) return {};
  const { readingPrefs, submittedManuscripts, guestId, ...rest } = parsed.data;
  return {
    ...rest,
    ...(guestId ? { guestId } : {}),
    ...(readingPrefs ? { readingPrefs } : {}),
    ...(submittedManuscripts?.length ? { submittedManuscripts } : {}),
  } as unknown as Partial<PublishingStoreState>;
}

/** Version 0 had pretend accounts and receipts that could belong to anyone who used the browser. */
export function migratePersistedState(stored: unknown, version: number): unknown {
  if (version >= 1 || typeof stored !== 'object' || stored === null) return stored;
  const kept: Record<string, unknown> = { ...stored };
  delete kept.demoAccount;
  delete kept.orders;
  delete kept.notifications;
  return kept;
}
