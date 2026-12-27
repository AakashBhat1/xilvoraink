import * as z from 'zod';
import { BOOK_FORMATS } from './catalogueSchema';
import {
  catalogueSlugSchema,
  emailSchema,
  idempotencyKeySchema,
  institutionSchema,
  personNameSchema,
  textField,
} from './fields';

export const MAX_ORDER_QUANTITY = 99;
export const MAX_ORDER_LINES = 100;
export const ORDER_CURRENCY = 'USD';

export const PAYMENT_PREFERENCES = ['purchase_order', 'grant', 'card'] as const;
export type PaymentPreference = (typeof PAYMENT_PREFERENCES)[number];

/** No status claims a payment: that arrives with the payment gateway. */
export const ORDER_STATUSES = ['awaiting_payment', 'no_payment_due', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const cents = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

export const orderItemInputSchema = z.strictObject({
  bookSlug: catalogueSlugSchema,
  format: z.enum(BOOK_FORMATS),
  quantity: z
    .number()
    .int('Use a whole number.')
    .min(1, 'Order at least 1.')
    .max(MAX_ORDER_QUANTITY, `Order at most ${String(MAX_ORDER_QUANTITY)} of one book.`),
});

const orderItemsSchema = z
  .array(orderItemInputSchema)
  .min(1, 'The cart is empty.')
  .max(MAX_ORDER_LINES, `An order can hold at most ${String(MAX_ORDER_LINES)} different items.`)
  .refine(
    (items) => new Set(items.map((item) => `${item.bookSlug} ${item.format}`)).size === items.length,
    'The same book and format is listed twice.',
  );

const promoCodeSchema = textField(40).toUpperCase().default('');

export const quoteRequestSchema = z.strictObject({
  items: orderItemsSchema,
  promoCode: promoCodeSchema,
});

export const orderAddressSchema = z.strictObject({
  name: personNameSchema,
  email: emailSchema,
  institution: institutionSchema.default(''),
  street: textField(300).min(5, 'Enter the street address.'),
  city: textField(120).min(2, 'Enter the city.'),
  country: textField(120).min(2, 'Enter the country.'),
  // Some countries have no postal codes.
  postalCode: textField(20).default(''),
});

/** Prices, status, owner and dates are decided by the server, so unknown fields are refused. */
export const orderRequestSchema = z.strictObject({
  idempotencyKey: idempotencyKeySchema,
  items: orderItemsSchema,
  promoCode: promoCodeSchema,
  /** The total the customer was shown. It is only compared, never used as the price. */
  expectedTotalCents: cents,
  paymentPreference: z.enum(PAYMENT_PREFERENCES),
  address: orderAddressSchema,
});

export const orderLineSchema = z.object({
  bookSlug: z.string(),
  format: z.enum(BOOK_FORMATS),
  title: z.string(),
  isbn: z.string(),
  quantity: z.number().int(),
  unitPriceCents: cents,
  lineTotalCents: cents,
});

export const quoteSchema = z.object({
  currency: z.string(),
  lines: z.array(orderLineSchema),
  /** Requested items that cannot be ordered any more. They are not part of the totals. */
  unavailable: z.array(z.object({ bookSlug: z.string(), format: z.enum(BOOK_FORMATS) })),
  subtotalCents: cents,
  discountCents: cents,
  totalCents: cents,
  promo: z.object({ code: z.string(), percentOff: z.number().int(), description: z.string() }).nullable(),
  /** True when a code was sent but gives no discount. */
  promoRejected: z.boolean(),
});

export const orderSummarySchema = z.object({
  number: z.string(),
  status: z.enum(ORDER_STATUSES),
  placedAt: z.string(),
  currency: z.string(),
  totalCents: cents,
  itemCount: z.number().int(),
});

export const orderSchema = orderSummarySchema.extend({
  subtotalCents: cents,
  discountCents: cents,
  promoCode: z.string().nullable(),
  paymentPreference: z.enum(PAYMENT_PREFERENCES),
  address: orderAddressSchema,
  lines: z.array(orderLineSchema),
});

export const orderNumberSchema = z.string().regex(/^XLV-ORD-\d{4}-\d{6,12}$/);

export type OrderItemInput = z.infer<typeof orderItemInputSchema>;
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type OrderAddress = z.infer<typeof orderAddressSchema>;
export type OrderRequest = z.infer<typeof orderRequestSchema>;
export type OrderLine = z.infer<typeof orderLineSchema>;
export type Quote = z.infer<typeof quoteSchema>;
export type OrderSummary = z.infer<typeof orderSummarySchema>;
export type Order = z.infer<typeof orderSchema>;
