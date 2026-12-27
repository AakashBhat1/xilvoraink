-- 003_catalogue_views.sql
-- Read models. Each catalogue_* view returns one JSON document per record in the exact shape of the
-- public API contract (packages/contracts/src/schemas/catalogueSchema.ts).
-- search_documents is the single search index over all content types: refresh it after catalogue writes.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE VIEW public.catalogue_subjects AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'slug', x.slug,
    'name', x.name,
    'shortDescription', x.short_description,
    'overview', x.overview,
    'keyThemes', x.key_themes,
    'iconName', x.icon_name,
    'relatedSlugs', x.related_slugs,
    'demoCounts', jsonb_build_object(
      'journals', (SELECT count(*) FROM public.journals r WHERE r.status = 'published' AND r.subject_slugs && (x.related_slugs || x.slug)),
      'articles', (SELECT count(*) FROM public.articles r WHERE r.status = 'published' AND r.subject_slugs && (x.related_slugs || x.slug)),
      'books', (SELECT count(*) FROM public.books r WHERE r.status = 'published' AND r.subject_slugs && (x.related_slugs || x.slug)))
  )) AS doc
FROM public.subjects x;

CREATE VIEW public.catalogue_people AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'slug', x.slug,
    'name', x.name,
    'roleTitle', x.role_title,
    'boardRole', x.board_role,
    'journalSlugs', x.journal_slugs,
    'affiliation', x.affiliation,
    'country', x.country,
    'orcidDemo', x.orcid,
    'subjectSlugs', x.subject_slugs,
    'bio', x.bio,
    'researchInterests', x.research_interests,
    'metricsDemo', x.metrics
  )) AS doc
FROM public.people x;

CREATE VIEW public.catalogue_journals AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'abbreviation', x.abbreviation,
    'sampleIssnPrint', x.issn_print,
    'sampleIssnOnline', x.issn_online,
    'subjectSlugs', x.subject_slugs,
    'publicationType', x.publication_type,
    'accessModel', x.access_model,
    'frequency', x.frequency,
    'foundedYear', x.founded_year,
    'description', x.description,
    'aimsAndScope', x.aims_and_scope,
    'submissionGuidelinesSummary', x.submission_guidelines,
    'ethicsCharterSummary', x.ethics_charter,
    'editorInChiefSlug', (SELECT m.person_slug FROM public.editorial_board_members m WHERE m.journal_slug = x.slug AND m.role = 'editor_in_chief'),
    'editorialBoardSlugs', (SELECT coalesce(jsonb_agg(m.person_slug ORDER BY m.position), '[]'::jsonb) FROM public.editorial_board_members m WHERE m.journal_slug = x.slug AND m.role = 'board_member'),
    'sampleApcTier', x.apc_tier,
    'metrics', x.metrics,
    'featured', x.featured,
    'coverTone', x.cover_tone
  )) AS doc
FROM public.journals x;

CREATE VIEW public.catalogue_articles AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'articleType', x.article_type,
    'journalSlug', x.journal_slug,
    'journalTitle', j.title,
    'volume', x.volume,
    'issue', x.issue,
    'pages', x.pages,
    'year', x.year,
    'publishedDate', x.published_date,
    'subjectSlugs', x.subject_slugs,
    'accessModel', x.access_model,
    'license', x.license,
    'sampleDoi', x.doi,
    'authors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.article_authors c WHERE c.article_slug = x.slug),
    'abstract', x.abstract,
    'keywords', x.keywords,
    'history', x.history,
    'sections', x.sections,
    'figures', x.figures,
    'tables', x.tables,
    'supplementary', x.supplementary,
    'references', x.reference_list,
    'metrics', x.metrics,
    'specialIssueSlug', x.special_issue_slug
  )) AS doc
FROM public.articles x
JOIN public.journals j ON j.slug = x.journal_slug;

CREATE VIEW public.catalogue_chapters AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'bookSlug', x.book_slug,
    'bookTitle', b.title,
    'chapterNumber', x.chapter_number,
    'title', x.title,
    'authors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.chapter_authors c WHERE c.chapter_slug = x.slug),
    'pages', x.pages,
    'year', x.year,
    'subjectSlugs', x.subject_slugs,
    'accessModel', x.access_model,
    'sampleDoi', x.doi,
    'abstract', x.abstract,
    'keywords', x.keywords,
    'previewExcerpt', x.preview_excerpt
  )) AS doc
FROM public.book_chapters x
JOIN public.books b ON b.slug = x.book_slug AND b.status = 'published';

CREATE VIEW public.catalogue_books AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'subtitle', x.subtitle,
    'bookType', x.book_type,
    'seriesSlug', x.series_slug,
    'seriesName', s.name,
    'edition', x.edition,
    'year', x.year,
    'publishedDate', x.published_date,
    'pagesCount', x.pages_count,
    'language', x.language,
    'subjectSlugs', x.subject_slugs,
    'accessModel', x.access_model,
    'sampleIsbn', x.isbn,
    'sampleDoi', x.doi,
    'authors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.book_authors c WHERE c.book_slug = x.slug),
    'synopsis', x.synopsis,
    'keyFeatures', x.key_features,
    'formats', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'format', f.format, 'samplePriceUsd', f.price_usd, 'samplePriceLabel', f.price_label,
        'sampleIsbn', f.isbn, 'availability', f.availability) ORDER BY f.position), '[]'::jsonb)
      FROM public.book_formats f WHERE f.book_slug = x.slug),
    'chapters', (
      SELECT coalesce(jsonb_agg(c.doc ORDER BY (c.doc ->> 'chapterNumber')::int), '[]'::jsonb)
      FROM public.catalogue_chapters c
      WHERE c.doc ->> 'bookSlug' = x.slug AND c.status = 'published'),
    'supplementary', x.supplementary,
    'sampleReviews', x.reviews,
    'metrics', x.metrics,
    'featured', x.featured,
    'bestseller', x.bestseller,
    'coverTone', x.cover_tone
  )) AS doc
FROM public.books x
LEFT JOIN public.series s ON s.slug = x.series_slug;

CREATE VIEW public.catalogue_series AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'slug', x.slug,
    'name', x.name,
    'issnDemo', x.issn,
    'editors', x.editors,
    'subjectSlugs', x.subject_slugs,
    'description', x.description
  )) AS doc
FROM public.series x;

CREATE VIEW public.catalogue_proceedings AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'acronym', x.acronym,
    'conferenceName', x.conference_name,
    'location', x.location,
    'dates', x.dates,
    'year', x.year,
    'subjectSlugs', x.subject_slugs,
    'accessModel', x.access_model,
    'sampleIsbn', x.isbn,
    'sampleDoi', x.doi,
    'editors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.proceedings_editors c WHERE c.proceedings_slug = x.slug),
    'overview', x.overview,
    'papers', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'title', p.title, 'authors', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'authorSlug', c.person_slug, 'name', c.name, 'affiliation', c.affiliation,
      'orcidDemo', c.orcid, 'isCorresponding', c.is_corresponding) ORDER BY c.position), '[]'::jsonb)
    FROM public.proceedings_paper_authors c WHERE c.paper_id = p.id),
        'pages', p.pages, 'sampleDoi', p.doi, 'abstract', p.abstract, 'track', p.track) ORDER BY p.position), '[]'::jsonb)
      FROM public.proceedings_papers p WHERE p.proceedings_slug = x.slug)
  )) AS doc
FROM public.proceedings x;

CREATE VIEW public.catalogue_special_issues AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'journalSlug', x.journal_slug,
    'journalTitle', j.title,
    'subjectSlugs', x.subject_slugs,
    'status', x.call_status,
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

CREATE VIEW public.catalogue_calls_for_papers AS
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
    'urgency', x.urgency,
    'summary', x.summary,
    'topics', x.topics,
    'submissionInstructions', x.submission_instructions
  )) AS doc
FROM public.calls_for_papers x
JOIN public.journals j ON j.slug = x.journal_slug;

CREATE VIEW public.catalogue_collections AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'category', x.category,
    'description', x.description,
    'curator', x.curator,
    'curatorAffiliation', x.curator_affiliation,
    'subjectSlugs', x.subject_slugs,
    'articleSlugs', x.article_slugs,
    'bookSlugs', x.book_slugs,
    'journalSlugs', x.journal_slugs,
    'publishedYear', x.published_year,
    'openAccessCount', x.open_access_count
  )) AS doc
FROM public.collections x;

CREATE VIEW public.catalogue_news AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'category', x.category,
    'publishedDate', x.published_date,
    'author', x.author,
    'summary', x.summary,
    'bodyParagraphs', x.body_paragraphs,
    'relatedLinks', x.related_links
  )) AS doc
FROM public.news x;

CREATE VIEW public.catalogue_events AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.id,
    'slug', x.slug,
    'title', x.title,
    'eventType', x.event_type,
    'dateLabel', x.date_label,
    'location', x.location,
    'format', x.format,
    'subjectSlugs', x.subject_slugs,
    'summary', x.summary,
    'speakers', x.speakers,
    'registrationOpen', x.registration_open
  )) AS doc
FROM public.events x;

CREATE VIEW public.catalogue_policies AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'key', x.slug,
    'path', x.path,
    'eyebrow', x.eyebrow,
    'title', x.title,
    'subtitle', x.subtitle,
    'metaDescription', x.meta_description,
    'lastReviewed', x.last_reviewed,
    'sections', x.sections
  )) AS doc
FROM public.policies x;

CREATE VIEW public.catalogue_faqs AS
SELECT x.slug, x.status, x.is_demo, x.position, x.updated_at,
  jsonb_strip_nulls(jsonb_build_object(
    'id', x.slug,
    'category', x.category,
    'title', x.title,
    'content', x.content
  )) AS doc
FROM public.faqs x;

CREATE MATERIALIZED VIEW public.search_documents AS
WITH docs AS (
  SELECT 'article' AS entity_type,
    x.id AS id,
    x.slug AS slug,
    '/articles/' || x.slug AS url,
    x.title AS title,
    j.title || ' · Vol. ' || x.volume || ', Issue ' || x.issue || ' (' || x.year || ')' AS subtitle,
    x.abstract AS snippet,
    x.year AS year,
    x.access_model AS access_model,
    x.article_type AS badge_label,
    x.subject_slugs AS subject_slugs,
    (x.metrics ->> 'citations')::int AS citations_count,
    x.article_type AS article_type,
    NULL::text AS book_type,
    ARRAY[x.journal_slug] AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    NULL::text AS location,
    NULL::numeric AS min_price_usd,
    ARRAY(SELECT v FROM public.article_authors c, unnest(ARRAY[c.name, c.affiliation]) WITH ORDINALITY AS u(v, n) WHERE c.article_slug = x.slug ORDER BY c.position, n) AS people,
    ARRAY[x.doi] AS identifiers,
    x.title AS f_title,
    array_to_string(x.keywords, ' ') AS f_keywords,
    concat_ws(' ', j.title, x.journal_slug, x.article_type) AS f_container,
    x.abstract AS f_body
  FROM public.articles x JOIN public.journals j ON j.slug = x.journal_slug
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'journal' AS entity_type,
    x.id AS id,
    x.slug AS slug,
    '/journals/' || x.slug AS url,
    x.title AS title,
    x.publication_type || ' · ' || x.frequency || ' · Sample ISSN: ' || x.issn_online AS subtitle,
    x.description AS snippet,
    NULL::int AS year,
    x.access_model AS access_model,
    x.publication_type AS badge_label,
    x.subject_slugs AS subject_slugs,
    NULL::int AS citations_count,
    NULL::text AS article_type,
    NULL::text AS book_type,
    ARRAY[x.slug] AS journal_slugs,
    x.publication_type AS publication_type,
    x.frequency AS frequency,
    NULL::text AS location,
    NULL::numeric AS min_price_usd,
    ARRAY(SELECT p.name || ' ' || p.affiliation FROM public.editorial_board_members m JOIN public.people p ON p.slug = m.person_slug WHERE m.journal_slug = x.slug ORDER BY m.role DESC, m.position) AS people,
    ARRAY[x.issn_print, x.issn_online, x.abbreviation] AS identifiers,
    x.title AS f_title,
    array_to_string(x.aims_and_scope, ' ') AS f_keywords,
    concat_ws(' ', x.publication_type, x.frequency) AS f_container,
    x.description AS f_body
  FROM public.journals x
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'book' AS entity_type,
    x.id AS id,
    x.slug AS slug,
    '/books/' || x.slug AS url,
    x.title AS title,
    x.book_type || ' · ' || x.edition || ' (' || x.year || ') · Sample ISBN: ' || x.isbn AS subtitle,
    x.synopsis AS snippet,
    x.year AS year,
    x.access_model AS access_model,
    x.book_type AS badge_label,
    x.subject_slugs AS subject_slugs,
    (x.metrics ->> 'citations')::int AS citations_count,
    NULL::text AS article_type,
    x.book_type AS book_type,
    NULL::text[] AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    NULL::text AS location,
    (SELECT min(f.price_usd) FROM public.book_formats f WHERE f.book_slug = x.slug) AS min_price_usd,
    ARRAY(SELECT v FROM public.book_authors c, unnest(ARRAY[c.name, c.affiliation]) WITH ORDINALITY AS u(v, n) WHERE c.book_slug = x.slug ORDER BY c.position, n) AS people,
    ARRAY[x.doi, x.isbn] || ARRAY(SELECT f.isbn FROM public.book_formats f WHERE f.book_slug = x.slug ORDER BY f.position) AS identifiers,
    x.title || ' ' || x.subtitle AS f_title,
    array_to_string(x.key_features, ' ') AS f_keywords,
    concat_ws(' ', x.book_type, s.name) AS f_container,
    x.synopsis AS f_body
  FROM public.books x LEFT JOIN public.series s ON s.slug = x.series_slug
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'chapter' AS entity_type,
    x.id AS id,
    x.slug AS slug,
    '/chapters/' || x.slug AS url,
    x.title AS title,
    b.title || ' · Chapter ' || x.chapter_number || ' (' || x.year || ')' AS subtitle,
    x.abstract AS snippet,
    x.year AS year,
    x.access_model AS access_model,
    'Book Chapter' AS badge_label,
    x.subject_slugs AS subject_slugs,
    NULL::int AS citations_count,
    NULL::text AS article_type,
    NULL::text AS book_type,
    NULL::text[] AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    NULL::text AS location,
    NULL::numeric AS min_price_usd,
    ARRAY(SELECT v FROM public.chapter_authors c, unnest(ARRAY[c.name, c.affiliation]) WITH ORDINALITY AS u(v, n) WHERE c.chapter_slug = x.slug ORDER BY c.position, n) AS people,
    ARRAY[x.doi] AS identifiers,
    x.title AS f_title,
    array_to_string(x.keywords, ' ') AS f_keywords,
    b.title AS f_container,
    x.abstract AS f_body
  FROM public.book_chapters x JOIN public.books b ON b.slug = x.book_slug AND b.status = 'published'
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'proceedings' AS entity_type,
    x.id AS id,
    x.slug AS slug,
    '/proceedings/' || x.slug AS url,
    x.title AS title,
    x.acronym || ' · ' || x.location || ' (' || x.year || ')' AS subtitle,
    x.overview AS snippet,
    x.year AS year,
    x.access_model AS access_model,
    'Conference Proceedings' AS badge_label,
    x.subject_slugs AS subject_slugs,
    NULL::int AS citations_count,
    NULL::text AS article_type,
    NULL::text AS book_type,
    NULL::text[] AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    x.location AS location,
    NULL::numeric AS min_price_usd,
    ARRAY(SELECT c.name || ' ' || c.affiliation FROM public.proceedings_editors c WHERE c.proceedings_slug = x.slug ORDER BY c.position) || ARRAY(SELECT a.name || ' ' || a.affiliation FROM public.proceedings_papers p JOIN public.proceedings_paper_authors a ON a.paper_id = p.id WHERE p.proceedings_slug = x.slug ORDER BY p.position, a.position) AS people,
    ARRAY[x.doi, x.isbn] || ARRAY(SELECT p.doi FROM public.proceedings_papers p WHERE p.proceedings_slug = x.slug ORDER BY p.position) AS identifiers,
    x.title || ' ' || x.acronym AS f_title,
    (SELECT string_agg(p.title || ' ' || p.track, ' ' ORDER BY p.position) FROM public.proceedings_papers p WHERE p.proceedings_slug = x.slug) AS f_keywords,
    concat_ws(' ', x.conference_name, x.location) AS f_container,
    x.overview AS f_body
  FROM public.proceedings x
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'author' AS entity_type,
    x.slug AS id,
    x.slug AS slug,
    '/authors/' || x.slug AS url,
    x.name AS title,
    x.role_title || ' · ' || x.affiliation AS subtitle,
    x.bio AS snippet,
    NULL::int AS year,
    NULL::text AS access_model,
    coalesce(x.board_role, 'Researcher Profile') AS badge_label,
    x.subject_slugs AS subject_slugs,
    (x.metrics ->> 'citationsCount')::int AS citations_count,
    NULL::text AS article_type,
    NULL::text AS book_type,
    x.journal_slugs AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    x.country AS location,
    NULL::numeric AS min_price_usd,
    ARRAY[x.name, x.affiliation] AS people,
    ARRAY[x.orcid] AS identifiers,
    x.name AS f_title,
    array_to_string(x.research_interests, ' ') AS f_keywords,
    concat_ws(' ', x.role_title, x.board_role, x.country) AS f_container,
    x.bio AS f_body
  FROM public.people x
  WHERE x.status = 'published'
  UNION ALL
  SELECT 'subject' AS entity_type,
    x.slug AS id,
    x.slug AS slug,
    '/subjects/' || x.slug AS url,
    x.name AS title,
    'Subject Portal · ' || array_to_string(x.key_themes[1:3], ' · ') AS subtitle,
    x.short_description AS snippet,
    NULL::int AS year,
    NULL::text AS access_model,
    'Subject Portal' AS badge_label,
    ARRAY[x.slug] AS subject_slugs,
    NULL::int AS citations_count,
    NULL::text AS article_type,
    NULL::text AS book_type,
    NULL::text[] AS journal_slugs,
    NULL::text AS publication_type,
    NULL::text AS frequency,
    NULL::text AS location,
    NULL::numeric AS min_price_usd,
    '{}'::text[] AS people,
    '{}'::text[] AS identifiers,
    x.name AS f_title,
    array_to_string(x.key_themes, ' ') AS f_keywords,
    NULL::text AS f_container,
    x.short_description || ' ' || x.overview AS f_body
  FROM public.subjects x
  WHERE x.status = 'published'
), labelled AS (
  SELECT docs.*,
    lower(array_to_string(identifiers, ' ')) AS l_identifiers,
    lower(array_to_string(people, ' ')) AS l_people,
    lower(concat_ws(' ',
      (SELECT string_agg(s.name, ' ') FROM public.subjects s WHERE s.slug = ANY (docs.subject_slugs)),
      array_to_string(docs.subject_slugs, ' '))) AS l_subjects,
    lower(f_title) AS l_title,
    lower(coalesce(f_keywords, '')) AS l_keywords,
    lower(coalesce(f_container, '')) AS l_container,
    lower(coalesce(f_body, '')) AS l_body
  FROM docs
)
SELECT entity_type, id, slug, url, title, subtitle, snippet, year, access_model, badge_label,
  subject_slugs, citations_count, article_type, book_type, journal_slugs, publication_type,
  frequency, location, min_price_usd, people, identifiers,
  l_title, l_identifiers, l_keywords, l_people, l_container, l_subjects, l_body,
  concat_ws(' ', l_title, l_identifiers, l_keywords, l_people, l_container, l_subjects, l_body) AS l_all,
  setweight(to_tsvector('english', l_title), 'A')
    || setweight(to_tsvector('english', l_keywords || ' ' || l_people), 'B')
    || setweight(to_tsvector('english', l_container || ' ' || l_subjects), 'C')
    || setweight(to_tsvector('english', l_body), 'D') AS search
FROM labelled
WITH DATA;

-- The unique index is what allows REFRESH MATERIALIZED VIEW CONCURRENTLY (no read lock).
CREATE UNIQUE INDEX search_documents_key ON public.search_documents (entity_type, slug);
CREATE INDEX search_documents_search_idx ON public.search_documents USING gin (search);
CREATE INDEX search_documents_trgm_idx ON public.search_documents USING gin (l_all gin_trgm_ops);
CREATE INDEX search_documents_subjects_idx ON public.search_documents USING gin (subject_slugs);
