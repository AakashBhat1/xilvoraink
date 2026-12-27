import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  forgotPasswordRequestSchema,
  MIN_PASSWORD_LENGTH,
  registerRequestSchema,
  signInRequestSchema,
  twoFactorCodeRequestSchema,
  type Account,
  type SignInResult,
} from '@xilvoraink/contracts';
import { LogOut, MailCheck, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { z } from 'zod';
import { showFormError } from '../account/formErrors';
import { readReturnPath } from '../account/returnPath';
import { applyAccount, signOut, useAccount } from '../account/session';
import { apiSend, describeError } from '../api/client';
import { AuthLayout } from '../components/account/AuthLayout';
import { DemoButtons } from '../components/demo/DemoButtons';
import { FormError, PRIMARY_BUTTON, SECONDARY_BUTTON, TextField } from '../components/account/fields';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';

type Mode = 'signin' | 'register';
type View = 'form' | 'two-factor' | 'forgot';

const LINK_BUTTON =
  'text-xs font-medium text-ink decoration-lime decoration-2 underline-offset-4 hover:underline';

export function SignInPage({ defaultMode }: { defaultMode?: Mode }) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { account, registrationOpen, demo } = useAccount();
  const [view, setView] = useState<View>('form');
  const [sentTo, setSentTo] = useState<{ email: string; purpose: 'register' | 'forgot' } | null>(null);
  // Decided when the page opens: someone already signed in sees their account card instead.
  const [justSignedIn, setJustSignedIn] = useState(false);
  const mode: Mode = defaultMode ?? 'signin';
  const returnPath = readReturnPath(search);

  usePageSeo({
    title: mode === 'register' ? 'Create Account' : 'Sign In',
    description:
      'Sign in or create a Xilvora Ink account to keep your saved publications and order books.',
    canonicalPath: mode === 'register' ? '/register' : '/login',
  });

  const finish = (signedIn: Account) => {
    setJustSignedIn(true);
    applyAccount(queryClient, signedIn);
    showToast({ title: 'Signed in', message: `Welcome, ${signedIn.name}.`, variant: 'success' });
  };

  const handleSignOut = async () => {
    try {
      await signOut(queryClient);
      showToast({ title: 'Signed out', message: 'Your details were removed from this browser.', variant: 'info' });
    } catch (error: unknown) {
      showToast({ title: 'You are still signed in', message: describeError(error), variant: 'error' });
    }
  };

  if (account && justSignedIn) return <Navigate to={returnPath} replace />;

  if (account) {
    return (
      <AuthLayout>
        <div className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-ambient">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-ink">{account.name}</h2>
              <p className="truncate text-xs text-muted">{account.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={returnPath} className={PRIMARY_BUTTON}>
              Continue
            </Link>
            <button type="button" onClick={() => void handleSignOut()} className={SECONDARY_BUTTON}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (demo) {
    return (
      <AuthLayout>
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-ink">Choose a side to try</h2>
          <p className="text-sm text-charcoal">
            You need no email address or password in the demo. As a customer you can order books. As
            staff you see the orders and messages. You can change sides at any time.
          </p>
          {returnPath.startsWith('/checkout') && (
            <p className="text-sm text-ink">Continue as a customer to order. Your cart is kept.</p>
          )}
          <div className="flex flex-col gap-3">
            <DemoButtons className={PRIMARY_BUTTON} />
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (sentTo) {
    return (
      <AuthLayout>
        <div className="space-y-4 rounded-card border border-border bg-surface p-6">
          <MailCheck className="h-8 w-8 text-olive" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">Check your email</h2>
          <p className="text-sm text-charcoal">
            {sentTo.purpose === 'register' ? (
              <>
                We sent a message to <strong>{sentTo.email}</strong>. Open the link in it and enter your
                password to finish creating your account. The link works for 24 hours.
              </>
            ) : (
              <>
                If <strong>{sentTo.email}</strong> has an account, we sent it a link to choose a new
                password. The link works for 1 hour.
              </>
            )}
          </p>
          <p className="text-xs text-muted">Nothing after a few minutes? Look in your spam folder.</p>
          <button
            type="button"
            className={LINK_BUTTON}
            onClick={() => {
              setSentTo(null);
              setView('form');
            }}
          >
            Use a different address
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      {view === 'two-factor' && (
        <TwoFactorForm onSignedIn={finish} onRestart={() => setView('form')} />
      )}
      {view === 'forgot' && (
        <ForgotPasswordForm
          onSent={(email) => setSentTo({ email, purpose: 'forgot' })}
          onBack={() => setView('form')}
        />
      )}
      {view === 'form' && (
        <>
          <div
            role="tablist"
            aria-label="Sign in or create an account"
            className="mb-8 grid grid-cols-2 rounded-full border border-border bg-surface-soft p-1"
          >
            {(['signin', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={mode === tab}
                onClick={() => navigate(`/${tab === 'signin' ? 'login' : 'register'}${search}`, { replace: true })}
                className={`rounded-full px-4 py-2.5 text-sm transition-all ${
                  mode === tab ? 'bg-lime font-bold text-ink' : 'font-medium text-muted hover:text-ink'
                }`}
              >
                {tab === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
          {returnPath.startsWith('/checkout') && (
            <p className="mb-6 rounded-card border border-border bg-surface p-4 text-sm text-ink">
              Please sign in to order. Your cart is kept.
            </p>
          )}
          {mode === 'signin' ? (
            <SignInForm
              onSignedIn={finish}
              onTwoFactor={() => setView('two-factor')}
              onForgot={() => setView('forgot')}
            />
          ) : registrationOpen ? (
            <RegisterForm onSent={(email) => setSentTo({ email, purpose: 'register' })} />
          ) : (
            <p className="rounded-card border border-border bg-surface p-5 text-sm text-ink">
              New accounts are not open yet. Please come back soon.
            </p>
          )}
        </>
      )}
    </AuthLayout>
  );
}

function SignInForm({
  onSignedIn,
  onTwoFactor,
  onForgot,
}: {
  onSignedIn: (account: Account) => void;
  onTwoFactor: () => void;
  onForgot: () => void;
}) {
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(signInRequestSchema),
    defaultValues: { email: '', password: '', remember: false },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values: z.output<typeof signInRequestSchema>) => {
    try {
      const result = await apiSend<SignInResult>('POST', '/auth/sign-in', values);
      if (result.status === 'signed_in') onSignedIn(result.account);
      else onTwoFactor();
    } catch (error: unknown) {
      showFormError(setError, ['email', 'password'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <h2 className="mb-6 text-2xl font-bold text-ink">Welcome back</h2>
      <FormError message={errors.root?.message} />
      <TextField label="Email address" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        action={
          <button type="button" onClick={onForgot} className={LINK_BUTTON}>
            Forgot password?
          </button>
        }
        {...register('password')}
      />
      <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-ink">
        <input type="checkbox" {...register('remember')} className="h-4 w-4 rounded accent-ink" />
        <span>Keep me signed in on this device for 30 days</span>
      </label>
      <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

function RegisterForm({ onSent }: { onSent: (email: string) => void }) {
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(registerRequestSchema),
    defaultValues: { name: '', institution: '', email: '', password: '' },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values: z.output<typeof registerRequestSchema>) => {
    try {
      await apiSend('POST', '/auth/register', values);
      onSent(values.email);
    } catch (error: unknown) {
      showFormError(setError, ['name', 'institution', 'email', 'password'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <h2 className="mb-6 text-2xl font-bold text-ink">Create your account</h2>
      <FormError message={errors.root?.message} />
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField
        label="Institution (optional)"
        autoComplete="organization"
        error={errors.institution?.message}
        {...register('institution')}
      />
      <TextField label="Email address" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${String(MIN_PASSWORD_LENGTH)} characters.`}
        error={errors.password?.message}
        {...register('password')}
      />
      <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
        {isSubmitting ? 'Creating…' : 'Create account'}
      </button>
    </form>
  );
}

function TwoFactorForm({
  onSignedIn,
  onRestart,
}: {
  onSignedIn: (account: Account) => void;
  onRestart: () => void;
}) {
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(twoFactorCodeRequestSchema),
    defaultValues: { code: '' },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values) => {
    try {
      const result = await apiSend<SignInResult>('POST', '/auth/two-factor', values);
      if (result.status === 'signed_in') onSignedIn(result.account);
    } catch (error: unknown) {
      showFormError(setError, ['code'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <h2 className="text-2xl font-bold text-ink">Enter your code</h2>
      <p className="text-sm text-charcoal">
        Open your authenticator app and enter the 6-digit code for Xilvora Ink. If you lost your phone,
        enter one of your recovery codes.
      </p>
      <FormError message={errors.root?.message} />
      <TextField label="Code" autoComplete="one-time-code" autoFocus error={errors.code?.message} {...register('code')} />
      <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
        {isSubmitting ? 'Checking…' : 'Continue'}
      </button>
      <button type="button" onClick={onRestart} className={LINK_BUTTON}>
        Start again
      </button>
    </form>
  );
}

function ForgotPasswordForm({ onSent, onBack }: { onSent: (email: string) => void; onBack: () => void }) {
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(forgotPasswordRequestSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values) => {
    try {
      await apiSend('POST', '/auth/forgot-password', values);
      onSent(values.email);
    } catch (error: unknown) {
      showFormError(setError, ['email'], error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <h2 className="text-2xl font-bold text-ink">Forgot your password?</h2>
      <p className="text-sm text-charcoal">Enter your email address and we will send you a link to choose a new one.</p>
      <FormError message={errors.root?.message} />
      <TextField label="Email address" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
      <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} w-full`}>
        {isSubmitting ? 'Sending…' : 'Send the link'}
      </button>
      <button type="button" onClick={onBack} className={LINK_BUTTON}>
        Back to sign in
      </button>
    </form>
  );
}

export default SignInPage;
