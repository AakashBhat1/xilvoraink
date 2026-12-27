import type { OrderLine } from '@xilvoraink/contracts';
import { formatMoney } from '../../shop/money';

export function OrderLines({ lines, currency }: { lines: readonly OrderLine[]; currency: string }) {
  return (
    <ul className="divide-y divide-border">
      {lines.map((line) => (
        <li
          key={`${line.bookSlug}-${line.format}`}
          className="flex items-start justify-between gap-4 py-3 text-sm"
        >
          <div className="min-w-0">
            <p className="font-editorial font-medium text-ink">{line.title}</p>
            <p className="text-xs text-muted">
              {line.format} · Quantity {line.quantity} · ISBN {line.isbn}
            </p>
          </div>
          <span className="shrink-0 font-bold text-ink">{formatMoney(line.lineTotalCents, currency)}</span>
        </li>
      ))}
    </ul>
  );
}
