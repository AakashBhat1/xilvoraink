-- 002_catalogue.sql
-- Publishing catalogue. Slugs are the public identifiers used in URLs, so they are the keys that
-- relations point at (ON UPDATE CASCADE keeps links intact if a slug is ever renamed).
-- Rows default to 'draft': nothing becomes public until it is explicitly published.

CREATE TABLE public.subjects (
  slug text PRIMARY KEY,
  name text NOT NULL,
  short_description text NOT NULL,
  overview text NOT NULL,
  key_themes text[] NOT NULL DEFAULT '{}',
  icon_name text NOT NULL,
  -- Subjects whose records also belong on this subject's page, including itself.
  related_slugs text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.people (
  slug text PRIMARY KEY,
  name text NOT NULL,
  role_title text NOT NULL,
  board_role text CHECK (board_role IN ('Editor-in-Chief', 'Associate Editor', 'Advisory Board', 'Guest Editor')),
  journal_slugs text[] NOT NULL DEFAULT '{}',
  affiliation text NOT NULL,
  country text NOT NULL,
  orcid text NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  bio text NOT NULL,
  research_interests text[] NOT NULL DEFAULT '{}',
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.journals (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  abbreviation text NOT NULL,
  issn_print text NOT NULL,
  issn_online text NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  publication_type text NOT NULL,
  access_model text NOT NULL CHECK (access_model IN ('Open Access', 'Hybrid OA', 'Subscription')),
  frequency text NOT NULL,
  founded_year int NOT NULL,
  description text NOT NULL,
  aims_and_scope text[] NOT NULL DEFAULT '{}',
  submission_guidelines text[] NOT NULL DEFAULT '{}',
  ethics_charter text[] NOT NULL DEFAULT '{}',
  apc_tier text NOT NULL,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  featured boolean,
  cover_tone text NOT NULL CHECK (cover_tone IN ('navy', 'blue', 'slate', 'teal')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.editorial_board_members (
  journal_slug text NOT NULL REFERENCES public.journals (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  role text NOT NULL CHECK (role IN ('editor_in_chief', 'board_member')),
  position int NOT NULL,
  PRIMARY KEY (journal_slug, role, position),
  UNIQUE (journal_slug, role, person_slug)
);
CREATE UNIQUE INDEX editorial_board_one_chief_idx
  ON public.editorial_board_members (journal_slug) WHERE role = 'editor_in_chief';
CREATE INDEX editorial_board_members_person_idx ON public.editorial_board_members (person_slug);

CREATE TABLE public.journal_issues (
  journal_slug text NOT NULL REFERENCES public.journals (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  volume int NOT NULL CHECK (volume > 0),
  issue int NOT NULL CHECK (issue > 0),
  year int NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (journal_slug, volume, issue)
);

CREATE TABLE public.special_issues (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  journal_slug text NOT NULL REFERENCES public.journals (slug) ON UPDATE CASCADE,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  call_status text NOT NULL CHECK (call_status IN ('Active', 'Upcoming', 'Closed')),
  submission_deadline date NOT NULL,
  published_date date,
  summary text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  submission_instructions text[] NOT NULL DEFAULT '{}',
  article_slugs text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.special_issue_editors (
  special_issue_slug text NOT NULL REFERENCES public.special_issues (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (special_issue_slug, position)
);
CREATE INDEX special_issue_editors_person_idx ON public.special_issue_editors (person_slug);

CREATE TABLE public.articles (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  article_type text NOT NULL,
  journal_slug text NOT NULL REFERENCES public.journals (slug) ON UPDATE CASCADE,
  volume int NOT NULL,
  issue int NOT NULL,
  pages text NOT NULL,
  year int NOT NULL,
  published_date date NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  access_model text NOT NULL CHECK (access_model IN ('Open Access', 'Hybrid OA', 'Subscription')),
  license text NOT NULL,
  doi text NOT NULL UNIQUE,
  abstract text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  history jsonb NOT NULL DEFAULT '{}'::jsonb,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sections) = 'array'),
  figures jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(figures) = 'array'),
  tables jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(tables) = 'array'),
  supplementary jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(supplementary) = 'array'),
  reference_list text[] NOT NULL DEFAULT '{}',
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  special_issue_slug text REFERENCES public.special_issues (slug) ON UPDATE CASCADE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (journal_slug, volume, issue)
    REFERENCES public.journal_issues (journal_slug, volume, issue) ON UPDATE CASCADE
);

CREATE INDEX articles_journal_issue_idx ON public.articles (journal_slug, volume, issue);
CREATE INDEX articles_special_issue_idx ON public.articles (special_issue_slug);

CREATE TABLE public.article_authors (
  article_slug text NOT NULL REFERENCES public.articles (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (article_slug, position)
);
CREATE INDEX article_authors_person_idx ON public.article_authors (person_slug);

CREATE TABLE public.series (
  slug text PRIMARY KEY,
  name text NOT NULL,
  issn text NOT NULL,
  editors text[] NOT NULL DEFAULT '{}',
  subject_slugs text[] NOT NULL DEFAULT '{}',
  description text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.books (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  subtitle text NOT NULL,
  book_type text NOT NULL,
  series_slug text REFERENCES public.series (slug) ON UPDATE CASCADE,
  edition text NOT NULL,
  year int NOT NULL,
  published_date date NOT NULL,
  pages_count int NOT NULL CHECK (pages_count > 0),
  language text NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  access_model text NOT NULL CHECK (access_model IN ('Open Access', 'Hybrid OA', 'Subscription')),
  isbn text NOT NULL,
  doi text NOT NULL UNIQUE,
  synopsis text NOT NULL,
  key_features text[] NOT NULL DEFAULT '{}',
  supplementary jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(supplementary) = 'array'),
  reviews jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(reviews) = 'array'),
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  featured boolean,
  bestseller boolean,
  cover_tone text NOT NULL CHECK (cover_tone IN ('navy', 'blue', 'slate', 'teal')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX books_series_idx ON public.books (series_slug);

CREATE TABLE public.book_authors (
  book_slug text NOT NULL REFERENCES public.books (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (book_slug, position)
);
CREATE INDEX book_authors_person_idx ON public.book_authors (person_slug);

CREATE TABLE public.book_formats (
  book_slug text NOT NULL REFERENCES public.books (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  format text NOT NULL CHECK (format IN ('Hardcover', 'Paperback', 'eBook (PDF/ePub)')),
  price_usd numeric(10, 2) NOT NULL CHECK (price_usd >= 0),
  price_label text NOT NULL,
  isbn text NOT NULL,
  availability text NOT NULL,
  PRIMARY KEY (book_slug, position),
  UNIQUE (book_slug, format)
);

CREATE TABLE public.book_chapters (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  book_slug text NOT NULL REFERENCES public.books (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  chapter_number int NOT NULL,
  title text NOT NULL,
  pages text NOT NULL,
  year int NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  access_model text NOT NULL CHECK (access_model IN ('Open Access', 'Hybrid OA', 'Subscription')),
  doi text NOT NULL UNIQUE,
  abstract text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  preview_excerpt text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (book_slug, chapter_number)
);

CREATE TABLE public.chapter_authors (
  chapter_slug text NOT NULL REFERENCES public.book_chapters (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (chapter_slug, position)
);
CREATE INDEX chapter_authors_person_idx ON public.chapter_authors (person_slug);

CREATE TABLE public.proceedings (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  acronym text NOT NULL,
  conference_name text NOT NULL,
  location text NOT NULL,
  dates text NOT NULL,
  year int NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  access_model text NOT NULL CHECK (access_model IN ('Open Access', 'Hybrid OA', 'Subscription')),
  isbn text NOT NULL,
  doi text NOT NULL UNIQUE,
  overview text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.proceedings_editors (
  proceedings_slug text NOT NULL REFERENCES public.proceedings (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (proceedings_slug, position)
);
CREATE INDEX proceedings_editors_person_idx ON public.proceedings_editors (person_slug);

CREATE TABLE public.proceedings_papers (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  proceedings_slug text NOT NULL REFERENCES public.proceedings (slug) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  title text NOT NULL,
  pages text NOT NULL,
  doi text NOT NULL UNIQUE,
  abstract text NOT NULL,
  track text NOT NULL,
  UNIQUE (proceedings_slug, position)
);

CREATE TABLE public.proceedings_paper_authors (
  paper_id text NOT NULL REFERENCES public.proceedings_papers (id) ON UPDATE CASCADE ON DELETE CASCADE,
  position int NOT NULL,
  person_slug text NOT NULL REFERENCES public.people (slug) ON UPDATE CASCADE,
  name text NOT NULL,
  affiliation text NOT NULL,
  orcid text,
  is_corresponding boolean,
  PRIMARY KEY (paper_id, position)
);
CREATE INDEX proceedings_paper_authors_person_idx ON public.proceedings_paper_authors (person_slug);

CREATE TABLE public.calls_for_papers (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  journal_slug text NOT NULL REFERENCES public.journals (slug) ON UPDATE CASCADE,
  special_issue_slug text REFERENCES public.special_issues (slug) ON UPDATE CASCADE,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  deadline date NOT NULL,
  urgency text NOT NULL CHECK (urgency IN ('Closing Soon', 'Open', 'Upcoming')),
  summary text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  submission_instructions text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.collections (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  curator text NOT NULL,
  curator_affiliation text NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  article_slugs text[] NOT NULL DEFAULT '{}',
  book_slugs text[] NOT NULL DEFAULT '{}',
  journal_slugs text[] NOT NULL DEFAULT '{}',
  published_year int NOT NULL,
  open_access_count int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.news (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  category text NOT NULL,
  published_date date NOT NULL,
  author text NOT NULL,
  summary text NOT NULL,
  body_paragraphs text[] NOT NULL DEFAULT '{}',
  related_links jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(related_links) = 'array'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.events (
  slug text PRIMARY KEY,
  id text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  title text NOT NULL,
  event_type text NOT NULL,
  date_label text NOT NULL,
  location text NOT NULL,
  format text NOT NULL,
  subject_slugs text[] NOT NULL DEFAULT '{}',
  summary text NOT NULL,
  speakers text[] NOT NULL DEFAULT '{}',
  registration_open boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.policies (
  slug text PRIMARY KEY,
  path text NOT NULL,
  eyebrow text NOT NULL,
  title text NOT NULL,
  subtitle text NOT NULL,
  meta_description text NOT NULL,
  last_reviewed text NOT NULL,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sections) = 'array'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.faqs (
  slug text PRIMARY KEY,
  category text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_slug text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('cover', 'figure')),
  storage_path text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  sha256 text NOT NULL,
  alt_text text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_demo boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX media_entity_idx ON public.media (entity_type, entity_slug);
