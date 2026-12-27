import * as z from 'zod';
import {
  catalogueSlugSchema,
  emailSchema,
  idempotencyKeySchema,
  institutionSchema,
  linkTokenSchema,
  personNameSchema,
  textField,
} from './fields';
import type { Order, OrderSummary } from './orderSchema';

export const CONTACT_TOPICS = [
  'Editorial Inquiry',
  'Technical Support',
  'Permissions & Licensing',
  'Institutional Licensing',
  'Press & Media',
  'General Inquiry',
] as const;

export const LIBRARY_PACKAGES = [
  'Subject Collections',
  'Evidence-Based Acquisition',
  'Pay-Per-View & Token Access',
  '30-Day Free Institutional Trial',
] as const;

/** Added to every public form; the server needs it only when Turnstile is turned on. */
const publicForm = {
  idempotencyKey: idempotencyKeySchema,
  turnstileToken: z.string().max(2048).optional(),
};

/** What the visitor fills in. The forms check the same rules before sending. */
export const contactFormSchema = z.strictObject({
  name: personNameSchema,
  email: emailSchema,
  affiliation: institutionSchema.default(''),
  topic: z.enum(CONTACT_TOPICS),
  subject: textField(200).min(4, 'Enter a subject of at least 4 characters.'),
  message: textField(5000).min(20, 'Write at least 20 characters.'),
});

export const libraryFormSchema = z.strictObject({
  name: personNameSchema,
  email: emailSchema,
  institution: institutionSchema.min(2, 'Enter the name of your institution or library.'),
  package: z.enum(LIBRARY_PACKAGES),
  notes: textField(2000).default(''),
});

export const contactRequestSchema = contactFormSchema.extend(publicForm);
export const libraryInquiryRequestSchema = libraryFormSchema.extend(publicForm);

export const newsletterRequestSchema = z.strictObject({
  email: emailSchema,
  /** Null for every discipline. */
  subjectSlug: catalogueSlugSchema.nullable().default(null),
  turnstileToken: publicForm.turnstileToken,
});

export const newsletterLinkSchema = z.strictObject({ token: linkTokenSchema });

export const INQUIRY_KINDS = ['contact', 'library'] as const;
export type InquiryKind = (typeof INQUIRY_KINDS)[number];

export const inquiryReceiptSchema = z.object({ reference: z.string(), receivedAt: z.string() });

export const INBOX_STATES = ['open', 'handled', 'all'] as const;
export type InboxState = (typeof INBOX_STATES)[number];

export const INBOX_PAGE_SIZE = 20;

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
});
export const subscriberQuerySchema = pageQuerySchema.extend({ q: textField(100).default('') });
export const inboxQuerySchema = subscriberQuerySchema.extend({
  state: z.enum(INBOX_STATES).default('open'),
});
export const inquiryQuerySchema = inboxQuerySchema.extend({ kind: z.enum(INQUIRY_KINDS) });
export const handledRequestSchema = z.strictObject({ handled: z.boolean() });

export interface Inquiry {
  id: string;
  kind: InquiryKind;
  reference: string;
  name: string;
  email: string;
  organisation: string;
  /** The contact topic, or the package a library asked about. */
  topic: string;
  subject: string;
  message: string;
  receivedAt: string;
  handledAt: string | null;
}

export interface Subscriber {
  id: string;
  email: string;
  /** Null for every discipline. */
  subject: string | null;
  confirmedAt: string;
}

export interface StaffOrderSummary extends OrderSummary {
  customerName: string;
  customerEmail: string;
  handledAt: string | null;
}

export interface StaffOrder extends Order {
  /** The confirmed address of the account that placed the order. */
  accountEmail: string;
  handledAt: string | null;
}

/** How many things still need attention. Subscribers are a plain total. */
export interface InboxCounts {
  contact: number;
  library: number;
  orders: number;
  subscribers: number;
}

export type ContactForm = z.infer<typeof contactFormSchema>;
export type LibraryForm = z.infer<typeof libraryFormSchema>;
export type ContactRequest = z.infer<typeof contactRequestSchema>;
export type LibraryInquiryRequest = z.infer<typeof libraryInquiryRequestSchema>;
export type NewsletterRequest = z.infer<typeof newsletterRequestSchema>;
export type InquiryReceipt = z.infer<typeof inquiryReceiptSchema>;
export type InboxQuery = z.infer<typeof inboxQuerySchema>;
export type InquiryQuery = z.infer<typeof inquiryQuerySchema>;
export type SubscriberQuery = z.infer<typeof subscriberQuerySchema>;
