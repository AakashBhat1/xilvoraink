import type { PaymentPreference } from '@xilvoraink/contracts';
import { Building2, CreditCard, GraduationCap, type LucideIcon } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import { PAYMENT_PREFERENCE_LABELS } from '../../shop/orders';
import type { CheckoutForm } from './checkoutForm';

const CHOICES: { value: PaymentPreference; hint: string; icon: LucideIcon }[] = [
  {
    value: 'purchase_order',
    hint: 'Your library or institution pays by invoice.',
    icon: Building2,
  },
  {
    value: 'grant',
    hint: 'The order is paid from research funding.',
    icon: GraduationCap,
  },
  {
    value: 'card',
    hint: 'Online card payment is not open yet. We will tell you how to pay. Do not send card numbers.',
    icon: CreditCard,
  },
];

export function PaymentChoice({ register }: { register: UseFormRegister<CheckoutForm> }) {
  return (
    <fieldset className="rounded-card border border-border bg-page p-6 shadow-ambient">
      <legend className="float-left mb-1 text-lg font-bold text-ink">How Do You Plan to Pay?</legend>
      <p className="clear-both mb-4 text-sm text-muted">
        Nothing is charged now. This helps us send you the right payment details.
      </p>
      <div className="space-y-3">
        {CHOICES.map(({ value, hint, icon: Icon }) => (
          <label
            key={value}
            className="flex cursor-pointer items-start gap-3 rounded-card border border-border bg-surface p-4 transition-colors hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-lime/20"
          >
            <input type="radio" value={value} {...register('paymentPreference')} className="mt-1 accent-ink" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-ink">{PAYMENT_PREFERENCE_LABELS[value]}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
            <Icon className="h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
