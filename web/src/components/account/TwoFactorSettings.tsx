import { useQueryClient } from '@tanstack/react-query';
import type { Account, RecoveryCodes, TwoFactorSetup } from '@xilvoraink/contracts';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { showFormError } from '../../account/formErrors';
import { recheckSessionAfter, sessionQuery } from '../../account/session';
import { apiSend } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { FormError, PRIMARY_BUTTON, SECONDARY_BUTTON, TextField } from './fields';

type Step =
  | { name: 'idle' }
  | { name: 'password' }
  | { name: 'scan'; setup: TwoFactorSetup }
  | { name: 'codes'; codes: string[] };

const REQUIRED_PASSWORD = { required: 'Enter your password.' };
const REQUIRED_CODE = { required: 'Enter the code.' };

export function TwoFactorSettings({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [step, setStep] = useState<Step>({ name: 'idle' });
  const { register, handleSubmit, setError, reset, formState } = useForm({
    defaultValues: { password: '', code: '' },
  });
  const { errors, isSubmitting } = formState;

  const show = (next: Step) => {
    reset();
    setStep(next);
  };
  const send = (work: (values: { password: string; code: string }) => Promise<void>) =>
    handleSubmit(async (values) => {
      try {
        await work(values);
      } catch (error: unknown) {
        recheckSessionAfter(queryClient, error);
        showFormError(setError, ['password', 'code'], error);
      }
    });
  const refreshSession = () => queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });

  const begin = send(async ({ password }) => {
    show({ name: 'scan', setup: await apiSend<TwoFactorSetup>('POST', '/me/two-factor/setup', { password }) });
  });
  const confirm = send(async ({ code }) => {
    const { recoveryCodes } = await apiSend<RecoveryCodes>('POST', '/me/two-factor/confirm', { code });
    show({ name: 'codes', codes: recoveryCodes });
    await refreshSession();
  });
  const disable = send(async ({ password, code }) => {
    await apiSend('POST', '/me/two-factor/disable', { password, code });
    show({ name: 'idle' });
    await refreshSession();
    showToast({ title: 'Two-factor sign-in is off', message: 'Your other devices were signed out.', variant: 'info' });
  });

  // Functions: registering a field that is not on screen would make the form fail without a message.
  const passwordField = () => (
    <TextField
      label="Password"
      type="password"
      autoComplete="current-password"
      error={errors.password?.message}
      {...register('password', REQUIRED_PASSWORD)}
    />
  );
  const codeField = () => (
    <TextField
      label="6-digit code"
      autoComplete="one-time-code"
      error={errors.code?.message}
      {...register('code', REQUIRED_CODE)}
    />
  );
  const cancel = (
    <button type="button" className={SECONDARY_BUTTON} onClick={() => show({ name: 'idle' })}>
      Cancel
    </button>
  );

  if (step.name === 'codes') {
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-ink">Save your recovery codes</h3>
        <p className="text-sm text-charcoal">
          Two-factor sign-in is on. If you lose your phone, each code signs you in once. Keep them
          somewhere safe: they are not shown again.
        </p>
        <ul className="grid gap-1 rounded-card border border-border bg-surface p-4 font-mono text-sm text-ink sm:grid-cols-2">
          {step.codes.map((code) => (
            <li key={code}>{code.match(/.{4}/g)?.join('-')}</li>
          ))}
        </ul>
        <button type="button" className={PRIMARY_BUTTON} onClick={() => show({ name: 'idle' })}>
          I have saved them
        </button>
      </div>
    );
  }

  if (step.name === 'scan') {
    return (
      <form noValidate onSubmit={(event) => void confirm(event)} className="space-y-4">
        <h3 className="text-sm font-bold text-ink">Connect your authenticator app</h3>
        <p className="text-sm text-charcoal">
          Scan this with an app such as Google Authenticator, then enter the code it shows.
        </p>
        <div className="inline-block rounded-card border border-border bg-white p-4">
          <QRCodeSVG value={step.setup.otpauthUri} size={168} title="Two-factor setup code" />
        </div>
        <p className="break-all text-xs text-muted">
          Cannot scan? Enter this key: <code className="font-mono text-ink">{step.setup.secret}</code>
        </p>
        <FormError message={errors.root?.message} />
        {codeField()}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
            Turn on
          </button>
          {cancel}
        </div>
      </form>
    );
  }

  if (step.name === 'password') {
    return (
      <form
        noValidate
        onSubmit={(event) => void (account.twoFactorEnabled ? disable : begin)(event)}
        className="space-y-4"
      >
        <h3 className="text-sm font-bold text-ink">
          {account.twoFactorEnabled ? 'Turn off two-factor sign-in' : 'Turn on two-factor sign-in'}
        </h3>
        <FormError message={errors.root?.message} />
        {passwordField()}
        {account.twoFactorEnabled && codeField()}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
            {account.twoFactorEnabled ? 'Turn off' : 'Continue'}
          </button>
          {cancel}
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-ink">
        Two-factor sign-in: {account.twoFactorEnabled ? 'on' : 'off'}
      </h3>
      <p className="text-sm text-charcoal">
        {account.twoFactorEnabled
          ? 'Signing in needs your password and a code from your phone.'
          : 'Protect your account with a code from your phone. Staff need this for the staff area.'}
      </p>
      <button type="button" className={SECONDARY_BUTTON} onClick={() => show({ name: 'password' })}>
        {account.twoFactorEnabled ? 'Turn off' : 'Turn on'}
      </button>
    </div>
  );
}
