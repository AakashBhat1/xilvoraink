import type { OrderItemInput } from '@xilvoraink/contracts';
import { useState, type FormEvent } from 'react';
import { describeError } from '../../api/client';
import { fetchQuote } from '../../shop/cart';
import { usePublishingStore } from '../../store/usePublishingStore';

/** Applies a code only after the server has accepted it, so a typing mistake keeps the old one. */
export function PromoCodeForm({ items }: { items: readonly OrderItemInput[] }) {
  const applied = usePublishingStore((s) => s.promoCode);
  const setPromoCode = usePublishingStore((s) => s.setPromoCode);
  const [input, setInput] = useState(applied);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const apply = async (event: FormEvent) => {
    event.preventDefault();
    const code = input.trim();
    if (!code) {
      setPromoCode('');
      setMessage(applied ? 'The promo code was removed.' : 'Enter a promo code first.');
      return;
    }
    setBusy(true);
    try {
      const { promo } = await fetchQuote(items, code);
      if (promo) {
        setPromoCode(promo.code);
        setInput(promo.code);
        setMessage(`${promo.code} applied: ${promo.description}.`);
      } else {
        setMessage('We do not know this code, or it has ended.');
      }
    } catch (error: unknown) {
      setMessage(describeError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={(event) => void apply(event)} className="border-t border-border pt-4">
      <label htmlFor="promo-input" className="mb-2 block text-xs font-medium text-muted">
        Promo or institutional code
      </label>
      <div className="flex items-center gap-2">
        <input
          id="promo-input"
          type="text"
          autoComplete="off"
          maxLength={40}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="For example SCHOLAR15"
          className="min-h-[42px] w-full min-w-0 flex-1 rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-[42px] rounded-full border border-ink px-5 text-xs font-bold text-ink hover:bg-surface disabled:opacity-60"
        >
          Apply
        </button>
      </div>
      <p role="status" className="mt-2 text-xs text-muted">
        {message}
      </p>
    </form>
  );
}
