import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface ContactFormProps {
  defaultTopic?: string;
}

const INQUIRY_TOPICS = [
  'Editorial Inquiry',
  'Technical Support',
  'Permissions & Licensing',
  'Institutional Licensing',
  'Press & Media',
  'General Inquiry',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface ContactValues {
  fullName: string;
  email: string;
  affiliation: string;
  topic: string;
  subject: string;
  message: string;
  privacyAccepted: boolean;
}

type ContactFieldKey = keyof ContactValues;

export function ContactForm({
  defaultTopic = 'Editorial Inquiry',
}: ContactFormProps) {
  const { showToast } = useToast();
  const baseId = useId();
  const resolvedDefaultTopic = INQUIRY_TOPICS.includes(defaultTopic)
    ? defaultTopic
    : 'Editorial Inquiry';

  const [values, setValues] = useState<ContactValues>({
    fullName: '',
    email: '',
    affiliation: '',
    topic: resolvedDefaultTopic,
    subject: '',
    message: '',
    privacyAccepted: false,
  });

  const [touched, setTouched] = useState<Partial<Record<ContactFieldKey, boolean>>>(
    {},
  );
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
    snapshot: ContactValues;
  } | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const topicRef = useRef<HTMLSelectElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const privacyRef = useRef<HTMLInputElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const validate = (data: ContactValues): Partial<Record<ContactFieldKey, string>> => {
    const errors: Partial<Record<ContactFieldKey, string>> = {};
    if (data.fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(data.email.trim())) {
      errors.email = 'Enter a valid email address (e.g., researcher@institution.edu).';
    }
    if (!data.topic) {
      errors.topic = 'Select an inquiry topic.';
    }
    if (data.subject.trim().length < 4) {
      errors.subject = 'Enter a concise inquiry subject (at least 4 characters).';
    }
    if (data.message.trim().length < 20) {
      errors.message = 'Provide inquiry details of at least 20 characters.';
    }
    if (!data.privacyAccepted) {
      errors.privacyAccepted =
        'Acknowledge the frontend demonstration privacy notice to proceed.';
    }
    return errors;
  };

  const errors = validate(values);

  const isFieldInvalid = (field: ContactFieldKey) =>
    Boolean((touched[field] || submittedAttempt) && errors[field]);

  const markTouched = (field: ContactFieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const focusField = (field: ContactFieldKey) => {
    const map: Partial<Record<ContactFieldKey, HTMLElement | null>> = {
      fullName: fullNameRef.current,
      email: emailRef.current,
      topic: topicRef.current,
      subject: subjectRef.current,
      message: messageRef.current,
      privacyAccepted: privacyRef.current,
    };
    map[field]?.focus();
  };

  const orderedFields: { key: ContactFieldKey; label: string }[] = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email Address' },
    { key: 'topic', label: 'Inquiry Topic' },
    { key: 'subject', label: 'Subject' },
    { key: 'message', label: 'Message' },
    { key: 'privacyAccepted', label: 'Privacy Acknowledgment' },
  ];

  const activeErrorEntries = orderedFields
    .filter((f) => isFieldInvalid(f.key))
    .map((f) => ({
      key: f.key,
      label: f.label,
      message: errors[f.key] ?? '',
    }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedAttempt(true);

    const validationErrors = validate(values);
    const firstInvalid = orderedFields.find((f) => validationErrors[f.key]);

    if (firstInvalid) {
      const errorCount = Object.keys(validationErrors).length;
      setLiveAnnouncement(
        `Submission blocked: ${errorCount} field${
          errorCount > 1 ? 's' : ''
        } require correction. Focus moved to ${firstInvalid.label}.`,
      );
      setTimeout(() => {
        focusField(firstInvalid.key);
      }, 0);
      return;
    }

    const randomCode = String(Math.floor(1000 + Math.random() * 9000));
    const refId = `XLV-INQ-${new Date().getUTCFullYear()}-${randomCode}`;
    setReceipt({
      referenceId: refId,
      submittedAt: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      snapshot: { ...values },
    });
    setLiveAnnouncement(
      `Demonstration inquiry recorded with reference ID ${refId}.`,
    );
    showToast({
      title: 'Demo Inquiry Recorded',
      message: `Reference ${refId} generated locally (no backend dispatch).`,
      variant: 'success',
    });
  };

  if (receipt) {
    return (
      <section
        aria-label="Demonstration Inquiry Receipt"
        className="rounded-card border border-success/40 bg-page p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-success"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-editorial border border-warning/40 bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy">
              Frontend Demonstration Receipt
            </span>
            <h2 className="mt-2 font-serif text-xl font-bold text-navy">
              Inquiry Recorded Locally
            </h2>
            <p className="mt-1 text-sm text-ink">
              Notice: This contact form operates strictly as a client-side demonstration. No message was transmitted to an external editorial or support server.
            </p>

            <dl className="mt-4 grid grid-cols-1 gap-3 rounded-editorial border border-border bg-surface p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Demo Reference ID
                </dt>
                <dd className="mt-0.5 font-mono font-bold text-navy">
                  {receipt.referenceId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Timestamp
                </dt>
                <dd className="mt-0.5 text-ink">{receipt.submittedAt}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Topic
                </dt>
                <dd className="mt-0.5 text-ink">{receipt.snapshot.topic}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Sender
                </dt>
                <dd className="mt-0.5 text-ink">
                  {receipt.snapshot.fullName} ({receipt.snapshot.email})
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Subject
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {receipt.snapshot.subject}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setValues({
                    fullName: '',
                    email: '',
                    affiliation: '',
                    topic: resolvedDefaultTopic,
                    subject: '',
                    message: '',
                    privacyAccepted: false,
                  });
                  setTouched({});
                  setSubmittedAttempt(false);
                  setLiveAnnouncement('');
                }}
                className="inline-flex min-h-[42px] items-center rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                Start Another Demo Inquiry
              </button>
              <Link
                to="/help"
                className="inline-flex min-h-[42px] items-center rounded-full border border-ink bg-page px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface"
              >
                Visit Help Center
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-card border border-border bg-page p-5 sm:p-6"
    >
      <div className="visually-hidden" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

      <div className="mb-5 flex items-start gap-2.5 rounded-card border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-ink">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
        <p>
          <strong>Frontend Demonstration Notice:</strong> This inquiry form validates inputs and generates a local confirmation receipt in your browser without sending data to a live mail server.
        </p>
      </div>

      {submittedAttempt && activeErrorEntries.length > 0 && (
        <div
          ref={errorSummaryRef}
          role="alert"
          className="mb-5 rounded-editorial border border-error/40 bg-[#FDF5F5] p-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Please review {activeErrorEntries.length} required field
              {activeErrorEntries.length > 1 ? 's' : ''}:
            </span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink">
            {activeErrorEntries.map((err) => (
              <li key={err.key}>
                <button
                  type="button"
                  onClick={() => focusField(err.key)}
                  className="font-semibold text-error underline hover:no-underline"
                >
                  {err.label}
                </button>
                : {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${baseId}-fullName`}
            className="block text-sm font-semibold text-navy"
          >
            Full Name <span className="text-error">*</span>
          </label>
          <input
            ref={fullNameRef}
            id={`${baseId}-fullName`}
            type="text"
            required
            autoComplete="name"
            value={values.fullName}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, fullName: e.target.value }))
            }
            onBlur={() => markTouched('fullName')}
            aria-invalid={isFieldInvalid('fullName') ? 'true' : 'false'}
            aria-describedby={
              isFieldInvalid('fullName') ? `${baseId}-fullName-err` : undefined
            }
            className={`mt-1.5 min-h-[44px] w-full rounded-editorial border px-3 py-2 text-base text-ink ${
              isFieldInvalid('fullName')
                ? 'border-error bg-[#FDF5F5]'
                : 'border-border bg-page'
            }`}
          />
          {isFieldInvalid('fullName') && (
            <p
              id={`${baseId}-fullName-err`}
              className="mt-1 flex items-center gap-1 text-xs font-medium text-error"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-email`}
            className="block text-sm font-semibold text-navy"
          >
            Email Address <span className="text-error">*</span>
          </label>
          <input
            ref={emailRef}
            id={`${baseId}-email`}
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, email: e.target.value }))
            }
            onBlur={() => markTouched('email')}
            placeholder="researcher@institution.edu"
            aria-invalid={isFieldInvalid('email') ? 'true' : 'false'}
            aria-describedby={
              isFieldInvalid('email') ? `${baseId}-email-err` : undefined
            }
            className={`mt-1.5 min-h-[44px] w-full rounded-editorial border px-3 py-2 text-base text-ink ${
              isFieldInvalid('email')
                ? 'border-error bg-[#FDF5F5]'
                : 'border-border bg-page'
            }`}
          />
          {isFieldInvalid('email') && (
            <p
              id={`${baseId}-email-err`}
              className="mt-1 flex items-center gap-1 text-xs font-medium text-error"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-affiliation`}
            className="block text-sm font-semibold text-navy"
          >
            Institution / Affiliation
          </label>
          <input
            id={`${baseId}-affiliation`}
            type="text"
            autoComplete="organization"
            value={values.affiliation}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, affiliation: e.target.value }))
            }
            placeholder="University, Library, or Research Lab"
            aria-invalid="false"
            className="mt-1.5 min-h-[44px] w-full rounded-editorial border border-border bg-page px-3 py-2 text-base text-ink"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-topic`}
            className="block text-sm font-semibold text-navy"
          >
            Inquiry Topic <span className="text-error">*</span>
          </label>
          <select
            ref={topicRef}
            id={`${baseId}-topic`}
            required
            value={values.topic}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, topic: e.target.value }));
              markTouched('topic');
            }}
            onBlur={() => markTouched('topic')}
            aria-invalid={isFieldInvalid('topic') ? 'true' : 'false'}
            aria-describedby={
              isFieldInvalid('topic') ? `${baseId}-topic-err` : undefined
            }
            className={`mt-1.5 min-h-[44px] w-full rounded-editorial border px-3 py-2 text-base text-ink ${
              isFieldInvalid('topic')
                ? 'border-error bg-[#FDF5F5]'
                : 'border-border bg-page'
            }`}
          >
            {INQUIRY_TOPICS.map((topicOption) => (
              <option key={topicOption} value={topicOption}>
                {topicOption}
              </option>
            ))}
          </select>
          {isFieldInvalid('topic') && (
            <p
              id={`${baseId}-topic-err`}
              className="mt-1 flex items-center gap-1 text-xs font-medium text-error"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.topic}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor={`${baseId}-subject`}
          className="block text-sm font-semibold text-navy"
        >
          Subject <span className="text-error">*</span>
        </label>
        <input
          ref={subjectRef}
          id={`${baseId}-subject`}
          type="text"
          required
          value={values.subject}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, subject: e.target.value }))
          }
          onBlur={() => markTouched('subject')}
          placeholder="Brief summary of your question or request"
          aria-invalid={isFieldInvalid('subject') ? 'true' : 'false'}
          aria-describedby={
            isFieldInvalid('subject') ? `${baseId}-subject-err` : undefined
          }
          className={`mt-1.5 min-h-[44px] w-full rounded-editorial border px-3 py-2 text-base text-ink ${
            isFieldInvalid('subject')
              ? 'border-error bg-[#FDF5F5]'
              : 'border-border bg-page'
          }`}
        />
        {isFieldInvalid('subject') && (
          <p
            id={`${baseId}-subject-err`}
            className="mt-1 flex items-center gap-1 text-xs font-medium text-error"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.subject}</span>
          </p>
        )}
      </div>

      <div className="mt-4">
        <label
          htmlFor={`${baseId}-message`}
          className="block text-sm font-semibold text-navy"
        >
          Message <span className="text-error">*</span>
        </label>
        <span
          id={`${baseId}-message-hint`}
          className="mt-0.5 block text-xs text-muted"
        >
          Minimum 20 characters. Include journal title or sample DOI if applicable.
        </span>
        <textarea
          ref={messageRef}
          id={`${baseId}-message`}
          required
          rows={5}
          value={values.message}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, message: e.target.value }))
          }
          onBlur={() => markTouched('message')}
          aria-invalid={isFieldInvalid('message') ? 'true' : 'false'}
          aria-describedby={
            isFieldInvalid('message')
              ? `${baseId}-message-hint ${baseId}-message-err`
              : `${baseId}-message-hint`
          }
          className={`mt-1.5 w-full rounded-editorial border px-3 py-2.5 text-base text-ink ${
            isFieldInvalid('message')
              ? 'border-error bg-[#FDF5F5]'
              : 'border-border bg-page'
          }`}
        />
        {isFieldInvalid('message') && (
          <p
            id={`${baseId}-message-err`}
            className="mt-1 flex items-center gap-1 text-xs font-medium text-error"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.message}</span>
          </p>
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-start gap-2.5">
          <input
            ref={privacyRef}
            id={`${baseId}-privacy`}
            type="checkbox"
            required
            checked={values.privacyAccepted}
            onChange={(e) => {
              setValues((prev) => ({
                ...prev,
                privacyAccepted: e.target.checked,
              }));
              markTouched('privacyAccepted');
            }}
            aria-invalid={isFieldInvalid('privacyAccepted') ? 'true' : 'false'}
            aria-describedby={
              isFieldInvalid('privacyAccepted')
                ? `${baseId}-privacy-err`
                : undefined
            }
            className="mt-1 h-5 w-5 shrink-0 rounded-editorial border-border text-primary"
          />
          <label
            htmlFor={`${baseId}-privacy`}
            className="text-sm leading-relaxed text-ink"
          >
            I understand this is a frontend demonstration without server submission, and have reviewed the{' '}
            <Link
              to="/privacy-policy"
              className="font-semibold text-primary underline hover:text-secondary"
            >
              Privacy Policy
            </Link>
            . <span className="text-error">*</span>
          </label>
        </div>
        {isFieldInvalid('privacyAccepted') && (
          <p
            id={`${baseId}-privacy-err`}
            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-error"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.privacyAccepted}</span>
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <span className="text-xs text-muted">
          Required fields are marked with <span className="text-error">*</span>
        </span>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Submit Demo Inquiry</span>
        </button>
      </div>
    </form>
  );
}

export default ContactForm;
