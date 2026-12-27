import * as z from 'zod';

// PostgreSQL text cannot hold a null character.
const withoutNull = (value: string): boolean => !value.includes('\0');

export const textField = (max: number) =>
  z.string().trim().max(max, `Use at most ${String(max)} characters.`).refine(withoutNull);

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Enter a valid email address.')
  .pipe(z.email('Enter a valid email address.'));

export const personNameSchema = textField(120).min(2, 'Enter your full name.');
export const institutionSchema = textField(200);

/** 32 random bytes, base64url. Used in emailed links. */
export const linkTokenSchema = z.string().regex(/^[\w-]{43}$/, 'This link is not valid.');

export const catalogueSlugSchema = z.string().regex(/^[\w-]{1,200}$/);

/**
 * Names one attempt to send something. Sending the same attempt again returns the first result
 * instead of saving it twice.
 */
export const idempotencyKeySchema = z.uuid().toLowerCase();
