import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { changePasswordRequestSchema, MIN_PASSWORD_LENGTH, type Account } from '@xilvoraink/contracts';
import { useForm } from 'react-hook-form';
import { showFormError } from '../../account/formErrors';
import { recheckSessionAfter } from '../../account/session';
import { ApiError, apiSend } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { FormError, SECONDARY_BUTTON, TextField } from './fields';

export function PasswordForm({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(changePasswordRequestSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values) => {
    try {
      await apiSend('POST', '/me/password', values);
      reset();
      void queryClient.invalidateQueries({ queryKey: ['me', account.id, 'sessions'] });
      showToast({ title: 'Password changed', message: 'Your other devices were signed out.', variant: 'success' });
    } catch (error: unknown) {
      if (error instanceof ApiError && error.code === 'WRONG_PASSWORD') {
        setError('currentPassword', { message: error.message });
        return;
      }
      recheckSessionAfter(queryClient, error);
      showFormError(setError, ['currentPassword', 'newPassword'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <h3 className="text-sm font-bold text-ink">Change password</h3>
      <FormError message={errors.root?.message} />
      {/* Lets password managers save the new password under the right account. */}
      <input type="email" value={account.email} autoComplete="username" readOnly hidden />
      <TextField
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${String(MIN_PASSWORD_LENGTH)} characters.`}
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <button type="submit" disabled={isSubmitting} className={SECONDARY_BUTTON}>
        {isSubmitting ? 'Changing…' : 'Change password'}
      </button>
    </form>
  );
}
