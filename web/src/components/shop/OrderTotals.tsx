import type { Quote } from '@xilvoraink/contracts';
import { formatMoney } from '../../shop/money';

interface OrderTotalsProps {
  totals: Pick<Quote, 'currency' | 'subtotalCents' | 'discountCents' | 'totalCents'>;
  promoCode?: string | null;
}

export function OrderTotals({ totals, promoCode }: OrderTotalsProps) {
  const { currency, subtotalCents, discountCents, totalCents } = totals;
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="font-medium text-ink">{formatMoney(subtotalCents, currency)}</dd>
      </div>
      {discountCents > 0 && (
        <div className="flex justify-between text-olive">
          <dt>Discount{promoCode ? ` (${promoCode})` : ''}</dt>
          <dd className="font-bold">-{formatMoney(discountCents, currency)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted">Delivery and taxes</dt>
        <dd className="text-right text-xs text-muted">Not included; we confirm them with you</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-border pt-3 font-bold text-ink">
        <dt className="text-base">Total</dt>
        <dd className="text-2xl">{formatMoney(totalCents, currency)}</dd>
      </div>
    </dl>
  );
}
