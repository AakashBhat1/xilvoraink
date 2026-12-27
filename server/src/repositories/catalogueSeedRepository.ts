import type { AuthorAffiliation } from '@xilvoraink/contracts';
import type { Sql, Tx } from '../db/client';
import type { CatalogueSeedData } from '../seed/catalogueSeedData';

type Row = Record<string, unknown>;

/**
 * Inserts demo rows, or updates them if they are still demo rows. A record that staff have taken
 * over (`is_demo = false`) is never touched. Returns the keys that are demo rows afterwards, so
 * child rows are only rewritten for those.
 */
async function upsertDemoRows(tx: Tx, table: string, rows: readonly Row[]): Promise<Set<string>> {
  if (rows.length > 0) {
    const values = rows.map((row, position) => ({
      ...row,
      position,
      status: 'published',
      is_demo: true,
    }));
    const updatable = Object.keys(values[0]!).filter((column) => column !== 'slug');
    const assignments = updatable.map((column) => tx`${tx(column)} = EXCLUDED.${tx(column)}`);
    await tx`
      INSERT INTO ${tx(table)} AS existing ${tx(values as never)}
      ON CONFLICT (slug) DO UPDATE
      SET ${assignments.map((part, index) => (index === 0 ? part : tx`, ${part}`))}, updated_at = now()
      WHERE existing.is_demo
    `;
  }
  const demoRows = await tx<{ slug: string }[]>`SELECT slug FROM ${tx(table)} WHERE is_demo`;
  return new Set(demoRows.map((row) => row.slug));
}

async function replaceChildren(
  tx: Tx,
  table: string,
  parentColumn: string,
  parents: ReadonlySet<string>,
  rows: readonly Row[],
): Promise<void> {
  await tx`DELETE FROM ${tx(table)} WHERE ${tx(parentColumn)} = ANY (${[...parents]})`;
  const owned = rows.filter((row) => parents.has(String(row[parentColumn])));
  if (owned.length > 0) {
    await tx`INSERT INTO ${tx(table)} ${tx(owned as never)}`;
  }
}

function peopleRows(
  parentColumn: string,
  parent: string,
  people: readonly AuthorAffiliation[],
): Row[] {
  return people.map((person, position) => ({
    [parentColumn]: parent,
    position,
    person_slug: person.authorSlug,
    name: person.name,
    affiliation: person.affiliation,
    orcid: person.orcidDemo ?? null,
    is_corresponding: person.isCorresponding ?? null,
  }));
}

async function seedPeopleAndSubjects(tx: Tx, data: CatalogueSeedData): Promise<void> {
  await upsertDemoRows(
    tx,
    'subjects',
    data.subjects.map((s) => ({
      slug: s.slug,
      name: s.name,
      short_description: s.shortDescription,
      overview: s.overview,
      key_themes: s.keyThemes,
      icon_name: s.iconName,
      related_slugs: s.relatedSlugs,
    })),
  );
  await upsertDemoRows(
    tx,
    'people',
    data.people.map((p) => ({
      slug: p.slug,
      name: p.name,
      role_title: p.roleTitle,
      board_role: p.boardRole ?? null,
      journal_slugs: p.journalSlugs,
      affiliation: p.affiliation,
      country: p.country,
      orcid: p.orcidDemo,
      subject_slugs: p.subjectSlugs,
      bio: p.bio,
      research_interests: p.researchInterests,
      metrics: tx.json(p.metricsDemo),
    })),
  );
}

async function seedJournals(tx: Tx, data: CatalogueSeedData): Promise<void> {
  const journals = await upsertDemoRows(
    tx,
    'journals',
    data.journals.map((j) => ({
      slug: j.slug,
      id: j.id,
      title: j.title,
      abbreviation: j.abbreviation,
      issn_print: j.sampleIssnPrint,
      issn_online: j.sampleIssnOnline,
      subject_slugs: j.subjectSlugs,
      publication_type: j.publicationType,
      access_model: j.accessModel,
      frequency: j.frequency,
      founded_year: j.foundedYear,
      description: j.description,
      aims_and_scope: j.aimsAndScope,
      submission_guidelines: j.submissionGuidelinesSummary,
      ethics_charter: j.ethicsCharterSummary,
      apc_tier: j.sampleApcTier,
      metrics: tx.json(j.metrics),
      featured: j.featured ?? null,
      cover_tone: j.coverTone,
    })),
  );
  await replaceChildren(
    tx,
    'editorial_board_members',
    'journal_slug',
    journals,
    data.journals.flatMap((j) => [
      {
        journal_slug: j.slug,
        person_slug: j.editorInChiefSlug,
        role: 'editor_in_chief',
        position: 0,
      },
      ...j.editorialBoardSlugs.map((personSlug, position) => ({
        journal_slug: j.slug,
        person_slug: personSlug,
        role: 'board_member',
        position,
      })),
    ]),
  );

  const issues = new Map(
    data.articles.map((a) => [
      `${a.journalSlug}/${String(a.volume)}/${String(a.issue)}`,
      {
        journal_slug: a.journalSlug,
        volume: a.volume,
        issue: a.issue,
        year: a.year,
        status: 'published',
        is_demo: true,
      },
    ]),
  );
  if (issues.size > 0) {
    await tx`
      INSERT INTO journal_issues ${tx([...issues.values()])}
      ON CONFLICT (journal_slug, volume, issue) DO NOTHING
    `;
  }
}

async function seedSpecialIssuesAndArticles(tx: Tx, data: CatalogueSeedData): Promise<void> {
  const specialIssues = await upsertDemoRows(
    tx,
    'special_issues',
    data['special-issues'].map((s) => ({
      slug: s.slug,
      id: s.id,
      title: s.title,
      journal_slug: s.journalSlug,
      subject_slugs: s.subjectSlugs,
      call_status: s.status,
      submission_deadline: s.submissionDeadline,
      published_date: s.publishedDate ?? null,
      summary: s.summary,
      topics: s.topics,
      submission_instructions: s.submissionInstructions,
      article_slugs: s.articleSlugs,
    })),
  );
  await replaceChildren(
    tx,
    'special_issue_editors',
    'special_issue_slug',
    specialIssues,
    data['special-issues'].flatMap((s) => peopleRows('special_issue_slug', s.slug, s.guestEditors)),
  );
  await upsertDemoRows(
    tx,
    'calls_for_papers',
    data['calls-for-papers'].map((c) => ({
      slug: c.slug,
      id: c.id,
      title: c.title,
      journal_slug: c.journalSlug,
      special_issue_slug: c.specialIssueSlug ?? null,
      subject_slugs: c.subjectSlugs,
      deadline: c.deadline,
      urgency: c.urgency,
      summary: c.summary,
      topics: c.topics,
      submission_instructions: c.submissionInstructions,
    })),
  );
  const articles = await upsertDemoRows(
    tx,
    'articles',
    data.articles.map((a) => ({
      slug: a.slug,
      id: a.id,
      title: a.title,
      article_type: a.articleType,
      journal_slug: a.journalSlug,
      volume: a.volume,
      issue: a.issue,
      pages: a.pages,
      year: a.year,
      published_date: a.publishedDate,
      subject_slugs: a.subjectSlugs,
      access_model: a.accessModel,
      license: a.license,
      doi: a.sampleDoi,
      abstract: a.abstract,
      keywords: a.keywords,
      history: tx.json(a.history),
      sections: tx.json(a.sections),
      figures: tx.json(a.figures),
      tables: tx.json(a.tables),
      supplementary: tx.json(a.supplementary),
      reference_list: a.references,
      metrics: tx.json(a.metrics),
      special_issue_slug: a.specialIssueSlug ?? null,
    })),
  );
  await replaceChildren(
    tx,
    'article_authors',
    'article_slug',
    articles,
    data.articles.flatMap((a) => peopleRows('article_slug', a.slug, a.authors)),
  );
}

async function seedBooks(tx: Tx, data: CatalogueSeedData): Promise<void> {
  await upsertDemoRows(
    tx,
    'series',
    data.series.map((s) => ({
      slug: s.slug,
      name: s.name,
      issn: s.issnDemo,
      editors: s.editors,
      subject_slugs: s.subjectSlugs,
      description: s.description,
    })),
  );
  const books = await upsertDemoRows(
    tx,
    'books',
    data.books.map((b) => ({
      slug: b.slug,
      id: b.id,
      title: b.title,
      subtitle: b.subtitle,
      book_type: b.bookType,
      series_slug: b.seriesSlug ?? null,
      edition: b.edition,
      year: b.year,
      published_date: b.publishedDate,
      pages_count: b.pagesCount,
      language: b.language,
      subject_slugs: b.subjectSlugs,
      access_model: b.accessModel,
      isbn: b.sampleIsbn,
      doi: b.sampleDoi,
      synopsis: b.synopsis,
      key_features: b.keyFeatures,
      supplementary: tx.json(b.supplementary),
      reviews: tx.json(b.sampleReviews),
      metrics: tx.json(b.metrics),
      featured: b.featured ?? null,
      bestseller: b.bestseller ?? null,
      cover_tone: b.coverTone,
    })),
  );
  await replaceChildren(
    tx,
    'book_authors',
    'book_slug',
    books,
    data.books.flatMap((b) => peopleRows('book_slug', b.slug, b.authors)),
  );
  await replaceChildren(
    tx,
    'book_formats',
    'book_slug',
    books,
    data.books.flatMap((b) =>
      b.formats.map((f, position) => ({
        book_slug: b.slug,
        position,
        format: f.format,
        price_usd: f.samplePriceUsd,
        price_label: f.samplePriceLabel,
        isbn: f.sampleIsbn,
        availability: f.availability,
      })),
    ),
  );
  const chapters = await upsertDemoRows(
    tx,
    'book_chapters',
    data.chapters.map((c) => ({
      slug: c.slug,
      id: c.id,
      book_slug: c.bookSlug,
      chapter_number: c.chapterNumber,
      title: c.title,
      pages: c.pages,
      year: c.year,
      subject_slugs: c.subjectSlugs,
      access_model: c.accessModel,
      doi: c.sampleDoi,
      abstract: c.abstract,
      keywords: c.keywords,
      preview_excerpt: c.previewExcerpt,
    })),
  );
  await replaceChildren(
    tx,
    'chapter_authors',
    'chapter_slug',
    chapters,
    data.chapters.flatMap((c) => peopleRows('chapter_slug', c.slug, c.authors)),
  );
}

async function seedProceedings(tx: Tx, data: CatalogueSeedData): Promise<void> {
  const proceedings = await upsertDemoRows(
    tx,
    'proceedings',
    data.proceedings.map((p) => ({
      slug: p.slug,
      id: p.id,
      title: p.title,
      acronym: p.acronym,
      conference_name: p.conferenceName,
      location: p.location,
      dates: p.dates,
      year: p.year,
      subject_slugs: p.subjectSlugs,
      access_model: p.accessModel,
      isbn: p.sampleIsbn,
      doi: p.sampleDoi,
      overview: p.overview,
    })),
  );
  await replaceChildren(
    tx,
    'proceedings_editors',
    'proceedings_slug',
    proceedings,
    data.proceedings.flatMap((p) => peopleRows('proceedings_slug', p.slug, p.editors)),
  );
  // Deleting a paper cascades to its authors, so both are rewritten together.
  await replaceChildren(
    tx,
    'proceedings_papers',
    'proceedings_slug',
    proceedings,
    data.proceedings.flatMap((p) =>
      p.papers.map((paper, position) => ({
        id: paper.id,
        proceedings_slug: p.slug,
        position,
        title: paper.title,
        pages: paper.pages,
        doi: paper.sampleDoi,
        abstract: paper.abstract,
        track: paper.track,
      })),
    ),
  );
  const paperAuthors = data.proceedings
    .filter((p) => proceedings.has(p.slug))
    .flatMap((p) => p.papers.flatMap((paper) => peopleRows('paper_id', paper.id, paper.authors)));
  if (paperAuthors.length > 0) {
    await tx`INSERT INTO proceedings_paper_authors ${tx(paperAuthors as never)}`;
  }
}

async function seedEditorialContent(tx: Tx, data: CatalogueSeedData): Promise<void> {
  await upsertDemoRows(
    tx,
    'collections',
    data.collections.map((c) => ({
      slug: c.slug,
      id: c.id,
      title: c.title,
      category: c.category,
      description: c.description,
      curator: c.curator,
      curator_affiliation: c.curatorAffiliation,
      subject_slugs: c.subjectSlugs,
      article_slugs: c.articleSlugs,
      book_slugs: c.bookSlugs,
      journal_slugs: c.journalSlugs,
      published_year: c.publishedYear,
      open_access_count: c.openAccessCount,
    })),
  );
  await upsertDemoRows(
    tx,
    'news',
    data.news.map((n) => ({
      slug: n.slug,
      id: n.id,
      title: n.title,
      category: n.category,
      published_date: n.publishedDate,
      author: n.author,
      summary: n.summary,
      body_paragraphs: n.bodyParagraphs,
      related_links: tx.json(n.relatedLinks),
    })),
  );
  await upsertDemoRows(
    tx,
    'events',
    data.events.map((e) => ({
      slug: e.slug,
      id: e.id,
      title: e.title,
      event_type: e.eventType,
      date_label: e.dateLabel,
      starts_at: e.startsAt,
      ends_at: e.endsAt,
      location: e.location,
      format: e.format,
      subject_slugs: e.subjectSlugs,
      summary: e.summary,
      speakers: e.speakers,
      registration_open: e.registrationOpen,
    })),
  );
  await upsertDemoRows(
    tx,
    'policies',
    data.policies.map((p) => ({
      slug: p.key,
      path: p.path,
      eyebrow: p.eyebrow,
      title: p.title,
      subtitle: p.subtitle,
      meta_description: p.metaDescription,
      last_reviewed: p.lastReviewed,
      sections: tx.json(p.sections),
    })),
  );
  await upsertDemoRows(
    tx,
    'faqs',
    data.faqs.map((f) => ({
      slug: f.id,
      category: f.category,
      title: f.title,
      content: f.content,
    })),
  );
}

/** Loads the demo catalogue in one transaction. Safe to run repeatedly. */
export async function seedDemoCatalogue(sql: Sql, data: CatalogueSeedData): Promise<void> {
  await sql.begin(async (tx) => {
    await seedPeopleAndSubjects(tx, data);
    await seedJournals(tx, data);
    await seedSpecialIssuesAndArticles(tx, data);
    await seedBooks(tx, data);
    await seedProceedings(tx, data);
    await seedEditorialContent(tx, data);
    await tx`REFRESH MATERIALIZED VIEW search_documents`;
  });
}
