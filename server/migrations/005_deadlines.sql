-- Open, closing and closed are worked out from dates, so nothing stays "Open" after its deadline.

-- Deadlines end at 23:59 Anywhere on Earth (UTC-12), which is noon UTC on the next day.
CREATE FUNCTION public.deadline_closes_at(deadline date) RETURNS timestamptz
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN ((deadline + 1) + time '12:00') AT TIME ZONE 'UTC';

-- Events carried only a text label. Rows without times count as ended until staff add them.
ALTER TABLE public.events
  ADD COLUMN starts_at timestamptz,
  ADD COLUMN ends_at timestamptz,
  ADD CHECK (ends_at >= starts_at);

CREATE OR REPLACE VIEW public.catalogue_special_issues AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'journalSlug', x.journal_slug,
    'journalTitle', j.title,
    'subjectSlugs', x.subject_slugs,
    'status', CASE
      WHEN now() >= public.deadline_closes_at(x.submission_deadline) THEN 'Closed'
      ELSE x.call_status
    END,
    'submissionDeadline', x.submission_deadline,
    'publishedDate', x.published_date,
    'guestEditors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.special_issue_editors c WHERE c.special_issue_slug = x.slug),
    'summary', x.summary,
    'topics', x.topics,
    'submissionInstructions', x.submission_instructions,
    'articleSlugs', x.article_slugs
  )) AS doc
FROM public.special_issues x
JOIN public.journals j ON j.slug = x.journal_slug;

CREATE OR REPLACE VIEW public.catalogue_calls_for_papers AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'journalSlug', x.journal_slug,
    'journalTitle', j.title,
    'specialIssueSlug', x.special_issue_slug,
    'subjectSlugs', x.subject_slugs,
    'deadline', x.deadline,
    'urgency', CASE
      WHEN now() >= public.deadline_closes_at(x.deadline) THEN 'Closed'
      WHEN x.urgency = 'Upcoming' THEN 'Upcoming'
      WHEN now() >= public.deadline_closes_at(x.deadline) - interval '30 days' THEN 'Closing Soon'
      ELSE 'Open'
    END,
    'summary', x.summary,
    'topics', x.topics,
    'submissionInstructions', x.submission_instructions
  )) AS doc
FROM public.calls_for_papers x
JOIN public.journals j ON j.slug = x.journal_slug;

CREATE OR REPLACE VIEW public.catalogue_events AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'eventType', x.event_type,
    'dateLabel', x.date_label,
    'startsAt', to_char(x.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'hasEnded', coalesce(now() >= x.ends_at, true),
    'location', x.location,
    'format', x.format,
    'subjectSlugs', x.subject_slugs,
    'summary', x.summary,
    'speakers', x.speakers,
    'registrationOpen', x.registration_open AND coalesce(now() < x.starts_at, false)
  )) AS doc
FROM public.events x;
