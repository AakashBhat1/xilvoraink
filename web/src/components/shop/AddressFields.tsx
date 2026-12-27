import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { TextField } from '../account/fields';
import type { CheckoutForm } from './checkoutForm';

interface AddressFieldsProps {
  register: UseFormRegister<CheckoutForm>;
  errors: FieldErrors<CheckoutForm>;
}

export function AddressFields({ register, errors }: AddressFieldsProps) {
  return (
    <section className="rounded-card border border-border bg-page p-6 shadow-ambient">
      <h2 className="mb-5 text-lg font-bold text-ink">Your Details</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Full Name *"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Email Address *"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Institution / Department (Optional)"
            autoComplete="organization"
            error={errors.institution?.message}
            {...register('institution')}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="Billing Address *"
            autoComplete="street-address"
            placeholder="120 University Crescent"
            error={errors.street?.message}
            {...register('street')}
          />
        </div>
        <TextField
          label="City *"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Country *"
            autoComplete="country-name"
            error={errors.country?.message}
            {...register('country')}
          />
          <TextField
            label="Postal Code"
            autoComplete="postal-code"
            error={errors.postalCode?.message}
            {...register('postalCode')}
          />
        </div>
      </div>
    </section>
  );
}
