-- Messages from the contact and library forms, newsletter sign-ups, and emails that wait for delivery.

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  kind text NOT NULL CHECK (kind IN ('contact', 'library')),
  reference text NOT NULL UNIQUE,
  idempotency_key uuid NOT NULL UNIQUE,
  request_hash bytea NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  organisation text NOT NULL,
  -- The contact topic, or the package a library asked about.
  topic text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  handled_at timestamptz
);
CREATE INDEX inquiries_recent_idx ON public.inquiries (kind, received_at DESC);
CREATE INDEX inquiries_open_idx ON public.inquiries (kind, received_at DESC) WHERE handled_at IS NULL;

-- Null for an email that waits until an email service is set up. Links that stop working expire, and
-- the default covers a server of the previous version, which only sends such links.
ALTER TABLE public.email_outbox ADD COLUMN expires_at timestamptz DEFAULT now() + interval '1 day';
UPDATE public.email_outbox SET expires_at = created_at + interval '1 day' WHERE status = 'pending';
CREATE INDEX email_outbox_expiry_idx ON public.email_outbox (expires_at) WHERE status = 'pending';
CREATE INDEX email_outbox_waiting_idx ON public.email_outbox (recipient_email, template_key)
  WHERE status = 'pending';
CREATE INDEX email_outbox_sent_idx ON public.email_outbox (sent_at) WHERE status = 'sent';

-- Nobody is subscribed until they open the emailed link, also when they change their choice.
CREATE TABLE public.newsletter_requests (
  token_hash bytea PRIMARY KEY,
  email text NOT NULL CHECK (email = lower(btrim(email))),
  subject_slug text REFERENCES public.subjects (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  -- Removed together with this email, some time after it went out, however long that takes.
  email_id uuid NOT NULL REFERENCES public.email_outbox (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX newsletter_requests_subject_idx ON public.newsletter_requests (subject_slug);
CREATE INDEX newsletter_requests_message_idx ON public.newsletter_requests (email_id);
CREATE INDEX newsletter_requests_address_idx ON public.newsletter_requests (email);

CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
  -- No ON DELETE: removing a subject must not silently change what people signed up for.
  subject_slug text REFERENCES public.subjects (slug) ON UPDATE CASCADE,
  -- Kept readable because every newsletter must carry it. All it can do is unsubscribe.
  unsubscribe_token text NOT NULL UNIQUE,
  confirmed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX newsletter_subscribers_subject_idx ON public.newsletter_subscribers (subject_slug);
CREATE INDEX newsletter_subscribers_recent_idx ON public.newsletter_subscribers (confirmed_at DESC);
