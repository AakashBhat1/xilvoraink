-- Accounts, sessions, staff roles, two-factor sign-in and per-reader data.
-- Tokens are stored only as SHA-256 hashes. Every expiry is compared with the database clock.

CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
  name text NOT NULL,
  institution text NOT NULL DEFAULT '',
  orcid text CHECK (orcid ~ '^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$'),
  occupation text NOT NULL DEFAULT 'Researcher'
    CHECK (occupation IN ('Researcher', 'Author', 'Editor', 'Librarian')),
  password_hash text NOT NULL,
  -- An account exists only once its email address has been confirmed.
  email_verified_at timestamptz NOT NULL DEFAULT now(),
  two_factor_secret bytea,
  two_factor_enabled_at timestamptz,
  two_factor_last_step bigint,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (two_factor_enabled_at IS NULL OR two_factor_secret IS NOT NULL)
);

-- Permissions. `users.occupation` is only what readers say about themselves and grants nothing.
CREATE TABLE public.user_roles (
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('author', 'reviewer', 'editor', 'admin', 'librarian')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE public.user_recovery_codes (
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  code_hash bytea NOT NULL,
  used_at timestamptz,
  PRIMARY KEY (user_id, code_hash)
);

CREATE TABLE public.sessions (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  token_hash bytea NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  remember boolean NOT NULL,
  two_factor_at timestamptz,
  ip text NOT NULL,
  user_agent text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  idle_expires_at timestamptz NOT NULL,
  absolute_expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON public.sessions (user_id);
CREATE INDEX sessions_expiry_idx ON public.sessions (absolute_expires_at);

-- The step between a correct password and a correct two-factor code.
CREATE TABLE public.sign_in_challenges (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  remember boolean NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sign_in_challenges_user_idx ON public.sign_in_challenges (user_id);

-- A registration holds its own password until the address owner confirms it, so nobody can
-- plant a password on an address they do not own.
CREATE TABLE public.pending_registrations (
  token_hash bytea PRIMARY KEY,
  email text NOT NULL CHECK (email = lower(btrim(email))),
  name text NOT NULL,
  institution text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX pending_registrations_email_idx ON public.pending_registrations (email);

CREATE TABLE public.password_reset_tokens (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX password_reset_tokens_user_idx ON public.password_reset_tokens (user_id);

-- Attempt counters keyed by account. Kept in the database so a restart does not reset them.
CREATE TABLE public.auth_throttles (
  key bytea PRIMARY KEY,
  attempts int NOT NULL,
  window_ends_at timestamptz NOT NULL
);

CREATE TABLE public.saved_items (
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  slug text NOT NULL,
  item jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, entity_type, slug)
);

CREATE TABLE public.reading_history (
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  slug text NOT NULL,
  item jsonb NOT NULL,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, entity_type, slug)
);
CREATE INDEX reading_history_recent_idx ON public.reading_history (user_id, viewed_at DESC);

-- Each browser's guest data can be added to one account, once.
CREATE TABLE public.guest_imports (
  guest_id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  imported_at timestamptz NOT NULL DEFAULT now()
);
