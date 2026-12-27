import { CONTACT_TOPICS, contactFormSchema } from '@xilvoraink/contracts';
import { AlertCircle, Send } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useMessageForm } from '../../forms/useMessageForm';
import { FormError, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../account/fields';
import { FieldError, FormField } from './FormField';
import { MessageReceipt } from './MessageReceipt';

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface ContactFormProps {
  defaultTopic?: ContactTopic;
}

const formSchema = contactFormSchema.extend({
  privacyAccepted: z.boolean().refine(Boolean, 'Please confirm that you have read the Privacy Policy.'),
});

const FIELD_LABELS = {
  name: 'Full Name',
  email: 'Email Address',
  affiliation: 'Institution / Affiliation',
  topic: 'Inquiry Topic',
  subject: 'Subject',
  message: 'Message',
  privacyAccepted: 'Privacy Policy',
} as const;
type FieldName = keyof typeof FIELD_LABELS;

export function ContactForm({ defaultTopic = 'Editorial Inquiry' }: ContactFormProps) {
  const { register, formState, setValue, setFocus, sent, submit, startAgain, securityCheck, formProps } =
    useMessageForm({
      endpoint: '/contact',
      schema: formSchema,
      defaultValues: {
        name: '',
        email: '',
        affiliation: '',
        topic: defaultTopic,
        subject: '',
        message: '',
        privacyAccepted: false,
      },
      toRequest: ({ privacyAccepted: _accepted, ...message }) => message,
    });
  const { errors, isSubmitting, isSubmitted } = formState;

  // Choosing another desk keeps what was already written.
  useEffect(() => setValue('topic', defaultTopic), [defaultTopic, setValue]);

  if (sent) {
    return (
      <MessageReceipt
        receipt={sent.receipt}
        email={sent.values.email}
        details={[
          { label: 'Topic', value: sent.values.topic },
          { label: 'Subject', value: sent.values.subject },
        ]}
        actions={
          <>
            <button type="button" onClick={startAgain} className={PRIMARY_BUTTON}>
              Write Another Message
            </button>
            <Link to="/help" className={SECONDARY_BUTTON}>
              Visit Help Center
            </Link>
          </>
        }
      />
    );
  }

  const invalid = (Object.keys(FIELD_LABELS) as FieldName[]).filter((name) => errors[name]);
  return (
    <form
      {...formProps}
      onSubmit={(event) => void submit(event)}
      className="space-y-4 rounded-card border border-border bg-page p-5 sm:p-6"
    >
      {isSubmitted && invalid.length > 0 && (
        <div role="alert" className="rounded-editorial border border-error/40 bg-[#FDF5F5] p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Please review {invalid.length} field{invalid.length > 1 ? 's' : ''}:
            </span>
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink">
            {invalid.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setFocus(name)}
                  className="font-semibold text-error underline hover:no-underline"
                >
                  {FIELD_LABELS[name]}
                </button>
                : {errors[name]?.message}
              </li>
            ))}
          </ul>
        </div>
      )}
      <FormError message={errors.root?.message} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label={FIELD_LABELS.name} required error={errors.name?.message}>
          {(control) => <input {...control} type="text" autoComplete="name" {...register('name')} />}
        </FormField>
        <FormField label={FIELD_LABELS.email} required error={errors.email?.message}>
          {(control) => (
            <input
              {...control}
              type="email"
              autoComplete="email"
              placeholder="researcher@institution.edu"
              {...register('email')}
            />
          )}
        </FormField>
        <FormField label={FIELD_LABELS.affiliation} error={errors.affiliation?.message}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="organization"
              placeholder="University, Library, or Research Lab"
              {...register('affiliation')}
            />
          )}
        </FormField>
        <FormField label={FIELD_LABELS.topic} required error={errors.topic?.message}>
          {(control) => (
            <select {...control} {...register('topic')}>
              {CONTACT_TOPICS.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <FormField label={FIELD_LABELS.subject} required error={errors.subject?.message}>
        {(control) => (
          <input
            {...control}
            type="text"
            placeholder="Brief summary of your question or request"
            {...register('subject')}
          />
        )}
      </FormField>
      <FormField
        label={FIELD_LABELS.message}
        required
        hint="At least 20 characters. Include the journal title or DOI if there is one."
        error={errors.message?.message}
      >
        {(control) => <textarea {...control} rows={5} {...register('message')} />}
      </FormField>

      <div>
        <label className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
          <input
            type="checkbox"
            {...register('privacyAccepted')}
            aria-invalid={Boolean(errors.privacyAccepted)}
            aria-describedby={errors.privacyAccepted ? 'contact-privacy-error' : undefined}
            className="mt-1 h-5 w-5 shrink-0 accent-ink"
          />
          <span>
            I agree that Xilvora Ink stores this message to answer it, and I have read the{' '}
            <Link to="/privacy-policy" className="font-semibold text-primary underline hover:text-secondary">
              Privacy Policy
            </Link>
            . <span className="text-error">*</span>
          </span>
        </label>
        <FieldError id="contact-privacy-error" message={errors.privacyAccepted?.message} />
      </div>
      {securityCheck}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <span className="text-xs text-muted">
          Required fields are marked with <span className="text-error">*</span>
        </span>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? 'Sending…' : 'Send Message'}</span>
        </button>
      </div>
    </form>
  );
}

export default ContactForm;
