import type { Tx } from '../db/client';

export type ReferencePrefix = 'XLV-ORD' | 'XLV-INQ' | 'XLV-LIB';

/** The year in a number follows this timezone, wherever the customer or the server is. */
const REFERENCE_TIMEZONE = 'Asia/Kolkata';

/**
 * The next number, such as `XLV-ORD-2026-000042`. A label for people, never proof of anything.
 * Others wait for the same counter until the transaction ends, so take it late.
 */
export async function nextReference(tx: Tx, prefix: ReferencePrefix): Promise<string> {
  const [row] = await tx<{ year: number; last: number }[]>`
    INSERT INTO public.reference_counters AS c (prefix, year, last_number)
    VALUES (${prefix}, extract(year FROM now() AT TIME ZONE ${REFERENCE_TIMEZONE})::int, 1)
    ON CONFLICT (prefix, year) DO UPDATE SET last_number = c.last_number + 1
    RETURNING year, last_number AS last`;
  if (!row) throw new Error('No reference number was issued.');
  return `${prefix}-${String(row.year)}-${String(row.last).padStart(6, '0')}`;
}
