import { ORDER_CURRENCY, type OrderItemInput, type OrderLine, type Quote } from '@xilvoraink/contracts';

/** A book format that can be ordered now, at its current price. */
export type OrderableFormat = Omit<OrderLine, 'quantity' | 'lineTotalCents'>;

export interface PromoCode {
  code: string;
  percentOff: number;
  description: string;
}

const formatKey = (item: { bookSlug: string; format: string }): string => `${item.bookSlug} ${item.format}`;

/** The only place where totals are worked out. Whole cents; half a cent of discount rounds up. */
export function priceItems(
  items: readonly OrderItemInput[],
  orderable: readonly OrderableFormat[],
  promo: PromoCode | undefined,
): Omit<Quote, 'promoRejected'> {
  const byKey = new Map(orderable.map((entry) => [formatKey(entry), entry]));
  const lines = items.flatMap((item): OrderLine[] => {
    const entry = byKey.get(formatKey(item));
    return entry
      ? [{ ...entry, quantity: item.quantity, lineTotalCents: entry.unitPriceCents * item.quantity }]
      : [];
  });
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const discountCents = promo ? Math.round((subtotalCents * promo.percentOff) / 100) : 0;
  return {
    currency: ORDER_CURRENCY,
    lines,
    unavailable: items
      .filter((item) => !byKey.has(formatKey(item)))
      .map(({ bookSlug, format }) => ({ bookSlug, format })),
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
    promo: promo ?? null,
  };
}
