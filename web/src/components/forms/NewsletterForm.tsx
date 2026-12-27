import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { useSubjectsForNavigation } from '../../api/catalogue';
import { useToast } from '../../context/ToastContext';

export interface NewsletterFormProps {
  variant?: 'footer' | 'inline' | 'card';
  defaultInterest?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({
  variant = 'card',
  defaultInterest = 'all-disciplines',
}: NewsletterFormProps) {
  const allSubjects = useSubjectsForNavigation();
  const { showToast } = useToast();
  const baseId = useId();
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(defaultInterest);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState('');

  const emailTrimmed = email.trim();
  const emailError =
    emailTrimmed.length === 0
      ? 'Enter your email address to subscribe to demonstration alerts.'
      : !EMAIL_PATTERN.test(emailTrimmed)
        ? 'Enter an email address in the format researcher@institution.edu.'
        : '';

  const showEmailError = (touched || submitted) && emailError !== '';
  const emailErrorId = `${baseId}-email-error`;
  const emailHintId = `${baseId}-email-hint`;

  const isFooter = variant === 'footer';
  const isInline = variant === 'inline';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setTouched(true);

    if (emailError) {
      setLiveMessage(`Form validation error: ${emailError}`);
      emailInputRef.current?.focus();
      return;
    }

    setSubscribedEmail(emailTrimmed);
    setLiveMessage(
      `Demonstration alert subscription recorded for ${emailTrimmed}.`,
    );
    showToast({
      title: 'Demo Alert Subscription Recorded',
      message: `${emailTrimmed} subscribed to ${
        interest === 'all-disciplines'
          ? 'All Disciplines'
          : (allSubjects.find((s) => s.slug === interest)?.name ?? interest)
      } (Frontend Demonstration Only).`,
      variant: 'success',
    });
  };

  if (subscribedEmail) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-card border p-4 ${
          isFooter
            ? 'border-charcoal bg-dark-surface text-white'
            : 'border-border bg-surface text-ink'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              isFooter ? 'text-lime' : 'text-olive'
            }`}
            aria-hidden="true"
          />
          <div className="text-sm">
            <p className="font-bold">
              Demonstration Alert Subscription Confirmed
            </p>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                isFooter ? 'text-dark-muted' : 'text-muted'
              }`}
            >
              Recorded for <strong className="font-semibold">{subscribedEmail}</strong>. Notice: Frontend demonstration only; no live mailing-list dispatch occurred.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubscribedEmail(null);
                setEmail('');
                setTouched(false);
                setSubmitted(false);
                setLiveMessage('');
              }}
              className={`mt-2.5 inline-flex min-h-[36px] items-center rounded-full border px-4 py-1 text-xs font-bold transition-colors ${
                isFooter
                  ? 'border-charcoal text-white hover:border-lime hover:text-lime'
                  : 'border-ink bg-page text-ink hover:bg-surface'
              }`}
            >
              Update Demo Subscription
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* Stitch Footer Pill Variant */
  if (isFooter) {
    return (
      <form noValidate onSubmit={handleSubmit} className="w-full space-y-2">
        <div className="visually-hidden" role="status" aria-live="polite">
          {liveMessage}
        </div>
        <label htmlFor={`${baseId}-email`} className="visually-hidden">
          Subscribe to new release alerts
        </label>
        <div className="flex items-center rounded-full border border-charcoal bg-dark-surface p-1.5 focus-within:border-lime">
          <input
            ref={emailInputRef}
            id={`${baseId}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (touched) setLiveMessage('');
            }}
            onBlur={() => setTouched(true)}
            placeholder="Subscribe to new release alerts..."
            aria-invalid={showEmailError ? 'true' : 'false'}
            aria-describedby={showEmailError ? emailErrorId : undefined}
            className="w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-dark-muted focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            Subscribe
          </button>
        </div>
        {showEmailError && (
          <p
            id={emailErrorId}
            className="flex items-center gap-1.5 px-2 text-xs font-medium text-[#FF8A80]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{emailError}</span>
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className={
        variant === 'card'
          ? 'rounded-card border border-border bg-surface p-5 shadow-ambient sm:p-6'
          : ''
      }
    >
      <div className="visually-hidden" role="status" aria-live="polite">
        {liveMessage}
      </div>

      {variant === 'card' && (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-olive">
            <Mail className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wide">
              Table of Contents & CFP Alerts (Demo)
            </span>
          </div>
          <h3 className="mt-1 font-sans text-xl font-bold text-ink">
            Stay Updated with Xilvora Ink
          </h3>
          <p className="mt-1 text-sm text-muted">
            Receive simulated journal issue alerts, newly published open-access monographs, and open Calls for Papers.
          </p>
        </div>
      )}

      <div
        className={
          isInline
            ? 'grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px_auto] md:items-end'
            : 'space-y-4'
        }
      >
        <div>
          <label
            htmlFor={`${baseId}-email`}
            className="block text-xs font-bold text-ink"
          >
            Email Address <span aria-hidden="true">*</span>
          </label>
          <span
            id={emailHintId}
            className="mt-0.5 block text-[11px] text-muted"
          >
            Format: researcher@institution.edu
          </span>
          <input
            ref={emailInputRef}
            id={`${baseId}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (touched) setLiveMessage('');
            }}
            onBlur={() => setTouched(true)}
            placeholder="researcher@institution.edu"
            aria-invalid={showEmailError ? 'true' : 'false'}
            aria-describedby={
              showEmailError ? `${emailHintId} ${emailErrorId}` : emailHintId
            }
            className={`mt-1.5 min-h-[44px] w-full rounded-full border px-4 py-2 text-sm transition-colors ${
              showEmailError
                ? 'border-error bg-[#FFF5F5] text-ink'
                : 'border-border bg-page text-ink focus:border-ink'
            }`}
          />
          {showEmailError && (
            <p
              id={emailErrorId}
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-error"
            >
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{emailError}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-interest`}
            className="block text-xs font-bold text-ink"
          >
            Discipline Alert Preference
          </label>
          <select
            id={`${baseId}-interest`}
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-full border border-border bg-page px-4 py-2 text-sm text-ink focus:border-ink"
          >
            <option value="all-disciplines">All Scholarly Disciplines</option>
            {allSubjects.map((subject) => (
              <option key={subject.slug} value={subject.slug}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            Subscribe to Demo Alerts
          </button>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Frontend Demonstration Notice: Subscriptions are validated locally in your browser without live mailing-list transmission.
      </p>
    </form>
  );
}

export default NewsletterForm;
