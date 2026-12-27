import {
  BOOK_FORMATS,
  MAX_HISTORY_ITEMS,
  MAX_ORDER_LINES,
  MAX_ORDER_QUANTITY,
  MAX_SAVED_ITEMS,
  historyItemSchema,
  savedItemSchema,
} from '@xilvoraink/contracts';
import { z } from 'zod';
import type { PublishingStoreState } from './usePublishingStore';

const cartItemSchema = z.object({
  bookSlug: z.string(),
  title: z.string(),
  authorsLabel: z.string(),
  sampleIsbn: z.string(),
  format: z.enum(BOOK_FORMATS),
  samplePriceUsd: z.number().nonnegative(),
  quantity: z
    .number()
    .int()
    .min(1)
    .transform((quantity) => Math.min(quantity, MAX_ORDER_QUANTITY)),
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
  fromDemo: z.boolean().catch(false),
  savedArticles: listOf(savedItemSchema, MAX_SAVED_ITEMS),
  recentlyViewed: listOf(historyItemSchema, MAX_HISTORY_ITEMS),
  searchHistory: listOf(z.string(), 10),
  cart: listOf(cartItemSchema, MAX_ORDER_LINES),
  promoCode: z.string().catch(''),
  checkoutKey: z.uuid().nullable().catch(null),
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

/**
 * Version 0 had pretend accounts and receipts that could belong to anyone who used the browser.
 * Version 1 kept orders in the browser; they are on the server now. The cart is carried over.
 */
export function migratePersistedState(stored: unknown, version: number): unknown {
  if (version >= 2 || typeof stored !== 'object' || stored === null) return stored;
  const { demoAccount: _account, orders: _orders, notifications, demoCart, ...kept } = stored as Record<
    string,
    unknown
  >;
  return {
    ...kept,
    ...(demoCart === undefined ? {} : { cart: demoCart }),
    ...(version >= 1 && notifications !== undefined ? { notifications } : {}),
  };
}
