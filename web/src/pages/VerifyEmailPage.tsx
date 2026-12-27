import { useQueryClient } from '@tanstack/react-query';
import type { SignInResult } from '@xilvoraink/contracts';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { showFormError } from '../account/formErrors';
import { useLinkToken } from '../account/linkToken';
import { applyAccount } from '../account/session';
import { apiSend } from '../api/client';
import { AuthLayout } from '../components/account/AuthLayout';
import { FormError, PRIMARY_BUTTON, TextField } from '../components/account/fields';
import { useToast } from '../context/ToastContext';
import { usePublishingStore } from '../store/usePublishingStore';
import { usePageSeo } from '../utils/seo';

export function VerifyEmailPage() {
  const token = useLinkToken();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const hasCart = usePublishingStore((s) => s.demoCart.length > 0);
  const { register, handleSubmit, setError, formState } = useForm({ defaultValues: { password: '' } });
  const { errors, isSubmitting } = formState;

  usePageSeo({
    title: 'Confirm Your Email',
    description: 'Finish creating your Xilvora Ink account.',
    canonicalPath: '/verify-email',
  });

  const submit = handleSubmit(async ({ password }) => {
    try {
      const result = await apiSend<SignInResult>('POST', '/auth/verify-email', { token, password });
      if (result.status !== 'signed_in') return;
      applyAccount(queryClient, result.account);
      showToast({ title: 'Your account is ready', message: `Welcome, ${result.account.name}.`, variant: 'success' });
      navigate(hasCart ? '/cart' : '/account', { replace: true });
    } catch (error: unknown) {
      showFormError(setError, ['password'], error);
    }
  });

  return (
    <AuthLayout>
      {token ? (
        <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">Confirm your email</h2>
          <p className="text-sm text-charcoal">Enter the password you chose to finish creating your account.</p>
          <FormError message={errors.root?.message} />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password', { required: 'Enter your password.' })}
          />
          <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
            {isSubmitting ? 'Confirming…' : 'Confirm and sign in'}
          </button>
        </form>
      ) : (
        <InvalidLink />
      )}
    </AuthLayout>
  );
}

export function InvalidLink() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-ink">This link is not complete</h2>
      <p className="text-sm text-charcoal">
        Open the link from your email again, or copy the whole address. If it is old, ask for a new one.
      </p>
      <Link to="/login" className={PRIMARY_BUTTON}>
        Go to sign in
      </Link>
    </div>
  );
}

export default VerifyEmailPage;
