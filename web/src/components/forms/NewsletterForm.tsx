import { emailSchema } from '@xilvoraink/contracts';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useAccount } from '../../account/session';
import { useSubjectsForNavigation } from '../../api/catalogue';
import { apiSend, describeError } from '../../api/client';
import { useHumanCheck } from '../../forms/useHumanCheck';

export interface NewsletterFormProps {
  variant?: 'footer' | 'inline' | 'card';
  /** A subject slug to start with; every discipline when left out. */
  defaultInterest?: string;
}

const ALL_DISCIPLINES = '';

export function NewsletterForm({ variant = 'card', defaultInterest = ALL_DISCIPLINES }: NewsletterFormProps) {
  const subjects = useSubjectsForNavigation();
  const { emailDelayed, demo } = useAccount();
  const id = useId();
  const emailInput = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(defaultInterest);
  const [touched, setTouched] = useState(false);
  const [problem, setProblem] = useState('');
  const [sending, setSending] = useState(false);
  const [requestedFor, setRequestedFor] = useState('');
  const check = useHumanCheck(touched);

  const isFooter = variant === 'footer';
  const problemId = `${id}-problem`;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const address = emailSchema.safeParse(email);
    if (!address.success) {
      setProblem('Enter an email address in the format researcher@institution.edu.');
      emailInput.current?.focus();
      return;
    }
    if (check.problem) {
      setProblem(check.problem);
      check.retry();
      return;
    }
    setProblem('');
    setSending(true);
    try {
      await apiSend('POST', '/newsletter', {
        email: address.data,
        subjectSlug: interest || null,
        ...(check.token ? { turnstileToken: check.token } : {}),
      });
      setRequestedFor(address.data);
    } catch (error: unknown) {
      setProblem(describeError(error));
    } finally {
      setSending(false);
      check.renew();
    }
  };

  if (requestedFor) {
    return (
      <div
        role="status"
        className={`rounded-card border p-4 ${
          isFooter ? 'border-charcoal bg-dark-surface text-white' : 'border-border bg-surface text-ink'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`mt-0.5 h-5 w-5 shrink-0 ${isFooter ? 'text-lime' : 'text-olive'}`}
            aria-hidden="true"
          />
          <div className="min-w-0 text-sm">
            <p className="font-bold">{emailDelayed ? 'Your request is saved' : 'Check your email'}</p>
            <p className={`mt-1 text-xs leading-relaxed ${isFooter ? 'text-dark-muted' : 'text-muted'}`}>
              {demo ? (
                'This is a demo, so no email is sent. On the real site, a link in an email confirms the newsletter.'
              ) : (
                <>
                  {emailDelayed && 'Our emails are delayed at the moment. '}A confirmation link should reach{' '}
                  <strong className="break-all font-semibold">{requestedFor}</strong>
                  {emailDelayed ? ' later' : ' in a few minutes'}. The newsletter starts after you open it.
                  If you asked more than once, use the newest email.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setRequestedFor('');
                setEmail('');
              }}
              className={`mt-2.5 inline-flex min-h-[36px] items-center rounded-full border px-4 py-1 text-xs font-bold transition-colors ${
                isFooter
                  ? 'border-charcoal text-white hover:border-lime hover:text-lime'
                  : 'border-ink bg-page text-ink hover:bg-surface'
              }`}
            >
              Use another address
            </button>
          </div>
        </div>
      </div>
    );
  }

  const problemMessage = problem && (
    <p
      id={problemId}
      role="alert"
      className={`flex items-start gap-1.5 text-xs font-medium ${isFooter ? 'px-2 text-[#FF8A80]' : 'mt-1.5 text-error'}`}
    >
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{problem}</span>
    </p>
  );
  const emailField = {
    ref: emailInput,
    id: `${id}-email`,
    type: 'email',
    autoComplete: 'email',
    value: email,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setEmail(event.target.value);
      setProblem('');
    },
    'aria-invalid': Boolean(problem),
    'aria-describedby': problem ? problemId : undefined,
  };
  const formProps = {
    noValidate: true,
    onFocus: () => setTouched(true),
    onSubmit: (event: FormEvent) => void submit(event),
  };

  if (isFooter) {
    return (
      <form {...formProps} className="w-full space-y-2">
        <label htmlFor={emailField.id} className="visually-hidden">
          Subscribe to our newsletter by email
        </label>
        <div className="flex items-center rounded-full border border-charcoal bg-dark-surface p-1.5 focus-within:border-lime">
          <input
            {...emailField}
            placeholder="Subscribe to our newsletter"
            className="w-full min-w-0 bg-transparent px-4 py-2 text-sm text-white placeholder:text-dark-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="shrink-0 rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-60"
          >
            Subscribe
          </button>
        </div>
        {problemMessage}
        {check.widget}
      </form>
    );
  }

  return (
    <form
      {...formProps}
      className={
        variant === 'card' ? 'rounded-card border border-border bg-surface p-5 shadow-ambient sm:p-6' : ''
      }
    >
      {variant === 'card' && (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-olive">
            <Mail className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wide">Newsletter</span>
          </div>
          <h3 className="mt-1 font-sans text-xl font-bold text-ink">Stay Updated with Xilvora Ink</h3>
          <p className="mt-1 text-sm text-muted">
            New issues, open-access books and open Calls for Papers in your discipline.
          </p>
        </div>
      )}

      <div
        className={
          variant === 'inline'
            ? 'grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px_auto] md:items-end'
            : 'space-y-4'
        }
      >
        <div>
          <label htmlFor={emailField.id} className="block text-xs font-bold text-ink">
            Email Address <span aria-hidden="true">*</span>
          </label>
          <input
            {...emailField}
            placeholder="researcher@institution.edu"
            className={`mt-1.5 min-h-[44px] w-full rounded-full border px-4 py-2 text-sm text-ink transition-colors ${
              problem ? 'border-error bg-[#FFF5F5]' : 'border-border bg-page focus:border-ink'
            }`}
          />
          {problemMessage}
        </div>
        <div>
          <label htmlFor={`${id}-interest`} className="block text-xs font-bold text-ink">
            Discipline
          </label>
          <select
            id={`${id}-interest`}
            value={interest}
            onChange={(event) => setInterest(event.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-full border border-border bg-page px-4 py-2 text-sm text-ink focus:border-ink"
          >
            <option value={ALL_DISCIPLINES}>All Scholarly Disciplines</option>
            {subjects.map((subject) => (
              <option key={subject.slug} value={subject.slug}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-60"
        >
          Subscribe
        </button>
      </div>
      {check.widget}
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        You confirm by email first, and every newsletter has a link to stop it.
      </p>
    </form>
  );
}

export default NewsletterForm;
