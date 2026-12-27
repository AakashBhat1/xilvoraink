import { CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLinkToken } from '../account/linkToken';
import { apiSend, describeError } from '../api/client';
import { FormError, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../components/account/fields';
import { usePageSeo } from '../utils/seo';

const TEXT = {
  confirm: {
    title: 'Confirm the Newsletter',
    question: 'Do you want to receive the Xilvora Ink newsletter at this email address?',
    button: 'Yes, subscribe me',
    done: 'You are subscribed. You can stop the newsletter at any time with the link in our emails.',
  },
  unsubscribe: {
    title: 'Stop the Newsletter',
    question: 'Do you want to stop receiving the Xilvora Ink newsletter?',
    button: 'Yes, unsubscribe me',
    done: 'You are unsubscribed and your address was removed from the newsletter.',
  },
} as const;

/** Opened from an email. Asks first, because mail programs open links by themselves to check them. */
export function NewsletterLinkPage({ action }: { action: keyof typeof TEXT }) {
  const text = TEXT[action];
  const token = useLinkToken();
  const [state, setState] = useState<'asking' | 'sending' | 'done'>('asking');
  const [problem, setProblem] = useState<string>();

  usePageSeo({
    title: `${text.title} | Xilvora Ink`,
    description: text.question,
    canonicalPath: `/newsletter/${action}`,
  });

  const send = async () => {
    setState('sending');
    setProblem(undefined);
    try {
      await apiSend('POST', `/newsletter/${action}`, { token });
      setState('done');
    } catch (error: unknown) {
      setProblem(describeError(error));
      setState('asking');
    }
  };

  const Icon = state === 'done' ? CheckCircle2 : Mail;
  return (
    <section className="mx-auto my-16 max-w-xl space-y-5 rounded-card border border-border bg-page p-8 text-center shadow-ambient">
      <Icon className="mx-auto h-8 w-8 text-olive" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-ink">{text.title}</h1>
      {!token && (
        <p className="text-sm text-charcoal">
          This link is not complete. Open the link from your email again, or copy the whole address.
        </p>
      )}
      {token && state !== 'done' && (
        <>
          <p className="text-sm text-charcoal">{text.question}</p>
          <FormError message={problem} />
          <button
            type="button"
            disabled={state === 'sending'}
            onClick={() => void send()}
            className={PRIMARY_BUTTON}
          >
            {text.button}
          </button>
        </>
      )}
      {state === 'done' && (
        <p role="status" className="text-sm text-charcoal">
          {text.done}
        </p>
      )}
      <p>
        <Link to="/" className={SECONDARY_BUTTON}>
          Go to the home page
        </Link>
      </p>
    </section>
  );
}

export default NewsletterLinkPage;
