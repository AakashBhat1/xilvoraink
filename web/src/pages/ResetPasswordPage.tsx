import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { MIN_PASSWORD_LENGTH, newPasswordSchema } from '@xilvoraink/contracts';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { showFormError } from '../account/formErrors';
import { useLinkToken } from '../account/linkToken';
import { applyAccount } from '../account/session';
import { apiSend } from '../api/client';
import { AuthLayout } from '../components/account/AuthLayout';
import { FormError, PRIMARY_BUTTON, TextField } from '../components/account/fields';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { InvalidLink } from './VerifyEmailPage';

const formSchema = z.object({ password: newPasswordSchema });

export function ResetPasswordPage() {
  const token = useLinkToken();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { password: '' },
  });
  const { errors, isSubmitting } = formState;

  usePageSeo({
    title: 'Choose a New Password',
    description: 'Choose a new password for your Xilvora Ink account.',
    canonicalPath: '/reset-password',
  });

  const submit = handleSubmit(async ({ password }) => {
    try {
      await apiSend('POST', '/auth/reset-password', { token, password });
      applyAccount(queryClient, null);
      showToast({ title: 'Password changed', message: 'Sign in with your new password.', variant: 'success' });
      navigate('/login', { replace: true });
    } catch (error: unknown) {
      showFormError(setError, ['password'], error);
    }
  });

  return (
    <AuthLayout>
      {token ? (
        <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">Choose a new password</h2>
          <p className="text-sm text-charcoal">Every device will be signed out.</p>
          <FormError message={errors.root?.message} />
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            hint={`At least ${String(MIN_PASSWORD_LENGTH)} characters.`}
            error={errors.password?.message}
            {...register('password')}
          />
          <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
            {isSubmitting ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      ) : (
        <InvalidLink />
      )}
    </AuthLayout>
  );
}

export default ResetPasswordPage;
