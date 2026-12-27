import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { OCCUPATIONS, updateProfileRequestSchema, type Account } from '@xilvoraink/contracts';
import { useForm } from 'react-hook-form';
import { showFormError } from '../../account/formErrors';
import { applyAccount, recheckSessionAfter } from '../../account/session';
import { apiSend } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { FormError, PRIMARY_BUTTON, TextField } from './fields';

export function ProfileForm({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(updateProfileRequestSchema),
    defaultValues: {
      name: account.name,
      institution: account.institution,
      orcid: account.orcid,
      occupation: account.occupation,
    },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (profile) => {
    try {
      await apiSend('PUT', '/me/profile', profile);
      applyAccount(queryClient, { ...account, ...profile });
      showToast({ title: 'Profile saved', message: 'Your details were updated.', variant: 'success' });
    } catch (error: unknown) {
      recheckSessionAfter(queryClient, error);
      showFormError(setError, ['name', 'institution', 'orcid', 'occupation'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="mt-4 space-y-4">
      <FormError message={errors.root?.message} />
      <p className="text-sm text-muted">{account.email}</p>
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField
        label="Institution"
        autoComplete="organization"
        error={errors.institution?.message}
        {...register('institution')}
      />
      <TextField
        label="ORCID iD"
        placeholder="0000-0000-0000-0000"
        error={errors.orcid?.message}
        {...register('orcid')}
      />
      <div>
        <label htmlFor="account-occupation" className="mb-1.5 block text-sm font-medium text-ink">
          I am a
        </label>
        <select
          id="account-occupation"
          {...register('occupation')}
          className="min-h-[46px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
        >
          {OCCUPATIONS.map((occupation) => (
            <option key={occupation} value={occupation}>
              {occupation}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
        {isSubmitting ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}
