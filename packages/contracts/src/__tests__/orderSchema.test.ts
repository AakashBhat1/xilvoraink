import { describe, expect, it } from 'vitest';
import { contactFormSchema, inquiryQuerySchema, newsletterRequestSchema } from '../schemas/inboxSchema';
import { MAX_ORDER_LINES, orderAddressSchema, orderNumberSchema, quoteRequestSchema } from '../schemas/orderSchema';

const item = { bookSlug: 'a-book', format: 'Hardcover', quantity: 1 };

describe('quoteRequestSchema', () => {
  it('tidies the promo code', () => {
    expect(quoteRequestSchema.parse({ items: [item], promoCode: ' scholar15 ' }).promoCode).toBe('SCHOLAR15');
    expect(quoteRequestSchema.parse({ items: [item] }).promoCode).toBe('');
  });

  it('limits quantities and the number of lines', () => {
    const lines = (count: number) => Array.from({ length: count }, (_, n) => ({ ...item, bookSlug: `book-${String(n)}` }));
    expect(quoteRequestSchema.safeParse({ items: lines(MAX_ORDER_LINES) }).success).toBe(true);
    expect(quoteRequestSchema.safeParse({ items: lines(MAX_ORDER_LINES + 1) }).success).toBe(false);
    for (const quantity of [0, -1, 1.5, 100, '2', NaN]) {
      expect(quoteRequestSchema.safeParse({ items: [{ ...item, quantity }] }).success, String(quantity)).toBe(false);
    }
  });
});

describe('orderAddressSchema', () => {
  const address = { name: 'Ada', email: 'A@Example.com', street: '1 Road', city: 'Dubai', country: 'UAE' };
  it('accepts countries without postal codes and tidies the email address', () => {
    expect(orderAddressSchema.parse(address)).toEqual({ ...address, email: 'a@example.com', institution: '', postalCode: '' });
  });
  it('refuses missing parts', () => {
    expect(orderAddressSchema.safeParse({ ...address, street: ' ' }).success).toBe(false);
  });
});

it('orderNumberSchema accepts only real order numbers', () => {
  expect(orderNumberSchema.safeParse('XLV-ORD-2026-000042').success).toBe(true);
  for (const text of ['XLV-ORD-1', 'XLV-INQ-2026-000042', ' XLV-ORD-2026-000042', "XLV-ORD-2026-000042'"]) {
    expect(orderNumberSchema.safeParse(text).success, text).toBe(false);
  }
});

describe('form schemas', () => {
  it('explain what is missing in a message', () => {
    const parsed = contactFormSchema.safeParse({ name: 'A', email: 'x', topic: 'General Inquiry', subject: '', message: '' });
    expect(parsed.error?.issues.map((issue) => issue.path[0])).toEqual(['name', 'email', 'subject', 'message']);
  });
  it('treat no discipline as all of them', () => {
    expect(newsletterRequestSchema.parse({ email: 'a@example.com' }).subjectSlug).toBeNull();
  });
  it('read inbox filters from the address', () => {
    expect(inquiryQuerySchema.parse({ kind: 'library', page: '3' })).toEqual({ kind: 'library', page: 3, q: '', state: 'open' });
    expect(inquiryQuerySchema.safeParse({ kind: 'library', page: '0' }).success).toBe(false);
  });
});
