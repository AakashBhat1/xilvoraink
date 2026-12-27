import { LIBRARY_PACKAGES, libraryFormSchema } from '@xilvoraink/contracts';
import { Send } from 'lucide-react';
import { useEffect } from 'react';
import { useMessageForm } from '../../forms/useMessageForm';
import { FormError, SECONDARY_BUTTON, TextField } from '../account/fields';
import { MessageReceipt } from './MessageReceipt';

export type LibraryPackage = (typeof LIBRARY_PACKAGES)[number];

export function LibraryInquiryForm({ selectedPackage }: { selectedPackage: LibraryPackage }) {
  const { register, formState, setValue, sent, submit, startAgain, securityCheck, formProps } =
    useMessageForm({
      endpoint: '/library-inquiries',
      schema: libraryFormSchema,
      defaultValues: { name: '', email: '', institution: '', package: selectedPackage, notes: '' },
      toRequest: (inquiry) => inquiry,
    });
  const { errors, isSubmitting } = formState;

  useEffect(() => setValue('package', selectedPackage), [selectedPackage, setValue]);

  if (sent) {
    return (
      <MessageReceipt
        receipt={sent.receipt}
        email={sent.values.email}
        details={[
          { label: 'Package', value: sent.values.package },
          { label: 'Institution', value: sent.values.institution },
        ]}
        actions={
          <button type="button" onClick={startAgain} className={SECONDARY_BUTTON}>
            Send Another Inquiry
          </button>
        }
      />
    );
  }

  return (
    <form
      {...formProps}
      onSubmit={(event) => void submit(event)}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <TextField label="Full Name *" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField
        label="Institutional Email *"
        type="email"
        autoComplete="email"
        placeholder="library@institution.edu"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Institution / Library Name *"
        autoComplete="organization"
        error={errors.institution?.message}
        {...register('institution')}
      />
      <div>
        <label htmlFor="lib-pkg" className="mb-1.5 block text-sm font-medium text-ink">
          Package Interest
        </label>
        <select
          id="lib-pkg"
          {...register('package')}
          className="min-h-[46px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
        >
          {LIBRARY_PACKAGES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <TextField
          label="FTE Count or Licensing Notes"
          placeholder="e.g., 18,000 FTE, interested in STEM & Law frontlist"
          error={errors.notes?.message}
          {...register('notes')}
        />
      </div>
      <div className="space-y-4 sm:col-span-2">
        {securityCheck}
        <FormError message={errors.root?.message} />
        <button
          type="submit"
          disabled={isSubmitting}
          className="ml-auto flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-8 text-sm font-bold text-lime transition-colors hover:bg-lime hover:text-ink disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Sending…' : 'Submit Licensing Inquiry'}</span>
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
