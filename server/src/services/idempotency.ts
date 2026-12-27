import { createHash } from 'node:crypto';
import { conflict, type AppError } from '../http/errors';

/** Identifies the content of a validated request. Schemas always produce fields in one order. */
export function contentHash(content: object): Buffer {
  return createHash('sha256').update(JSON.stringify(content)).digest();
}

export const keyReused = (): AppError =>
  conflict(
    'This was already sent with different details. Reload the page to see what was saved.',
    'IDEMPOTENCY_KEY_REUSED',
  );
