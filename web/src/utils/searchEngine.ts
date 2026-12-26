import { ARTICLES } from '../data/articles';
import { BOOK_CHAPTERS, BOOKS } from '../data/books';
import { JOURNALS } from '../data/journals';
import { PROCEEDINGS } from '../data/proceedings';
import { RESEARCHER_PROFILES } from '../data/profiles';
import { SUBJECTS } from '../data/subjects';
import type {
  AccessModel,
  Book,
  BookType,
  Journal,
  SubjectSlug,
} from '../types/publishing';
import type {
  SearchFilters,
  SearchResultItem,
  SearchScope,
  SearchSuggestion,
  SortOption,
} from '../types/search';

const VALID_SCOPES = new Set<SearchScope>([
  'all',
  'articles',
  'journals',
  'books',
  'chapters',
  'proceedings',
  'authors',
  'topics',
]);

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  query: '',
  scope: 'all',
  subjects: [],
  accessModels: [],
  articleTypes: [],
  bookTypes: [],
  journalSlugs: [],
  publicationTypes: [],
  frequencies: [],
  locations: [],
  urgencies: [],
  specialIssueStatuses: [],
  yearFrom: undefined,
  yearTo: undefined,
  authorQuery: undefined,
  doiOrIsbnQuery: undefined,
  letter: undefined,
};

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function tokenizeQuery(query: string): string[] {
  const normalized = normalizeText(query);
  if (!normalized) {
    return [];
  }
  return normalized
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0 && token !== 'and');
}

function normalizeScope(scope: unknown): SearchScope {
  if (typeof scope === 'string' && VALID_SCOPES.has(scope as SearchScope)) {
    return scope as SearchScope;
  }
  return 'all';
}

function sanitizeYearBound(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return undefined;
}

function getSubjectNameMap(): Map<SubjectSlug, string> {
  const map = new Map<SubjectSlug, string>();
  for (const subject of SUBJECTS) {
    map.set(subject.slug, subject.name);
  }
  return map;
}

function getProfileNameMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const profile of RESEARCHER_PROFILES) {
    map.set(profile.slug, `${profile.name} ${profile.affiliation}`);
  }
  return map;
}

function computeQueryScore(
  rawQuery: string,
  tokens: string[],
  fields: {
    title: string;
    identifiers?: string[];
    keywords?: string[];
    authors?: string[];
    container?: string;
    subjects?: string[];
    body?: string;
  },
): number {
  if (tokens.length === 0) {
    return 1;
  }

  const normalizedQuery = normalizeText(rawQuery);
  const titleLower = fields.title.toLowerCase();
  const idsLower = (fields.identifiers ?? []).join(' ').toLowerCase();
  const keywordsLower = (fields.keywords ?? []).join(' ').toLowerCase();
  const authorsLower = (fields.authors ?? []).join(' ').toLowerCase();
  const containerLower = (fields.container ?? '').toLowerCase();
  const subjectsLower = (fields.subjects ?? []).join(' ').toLowerCase();
  const bodyLower = (fields.body ?? '').toLowerCase();

  const combined = `${titleLower} ${idsLower} ${keywordsLower} ${authorsLower} ${containerLower} ${subjectsLower} ${bodyLower}`;

  // Support simple OR syntax when query uses explicit " OR "
  const hasOrOperator = /\s+or\s+/i.test(rawQuery);
  if (hasOrOperator) {
    const branches = rawQuery
      .split(/\s+or\s+/i)
      .map((branch) => branch.trim().toLowerCase())
      .filter(Boolean);
    const anyBranchMatches = branches.some((branch) => combined.includes(branch));
    if (!anyBranchMatches) {
      return 0;
    }
  } else {
    for (const token of tokens) {
      if (!combined.includes(token)) {
        return 0;
      }
    }
  }

  let score = 10;

  if (titleLower === normalizedQuery) {
    score += 140;
  } else if (titleLower.startsWith(normalizedQuery)) {
    score += 90;
  } else if (titleLower.includes(normalizedQuery)) {
    score += 65;
  }

  if (idsLower && idsLower.includes(normalizedQuery)) {
    score += 110;
  }

  for (const token of tokens) {
    if (titleLower.includes(token)) {
      score += 30;
    }
    if (idsLower.includes(token)) {
      score += 40;
    }
    if (keywordsLower.includes(token)) {
      score += 22;
    }
    if (authorsLower.includes(token)) {
      score += 20;
    }
    if (subjectsLower.includes(token)) {
      score += 16;
    }
    if (containerLower.includes(token)) {
      score += 14;
    }
    if (bodyLower.includes(token)) {
      score += 8;
    }
  }

  return score;
}

function matchesLetter(title: string, letter?: string): boolean {
  if (!letter) {
    return true;
  }
  const clean = letter.trim().toUpperCase();
  if (!clean || clean === 'ALL') {
    return true;
  }
  return title.trim().toUpperCase().startsWith(clean);
}

function matchesYearBounds(
  year: number | undefined,
  yearFrom: number | undefined,
  yearTo: number | undefined,
): boolean {
  if (yearFrom === undefined && yearTo === undefined) {
    return true;
  }
  if (year === undefined) {
    return false;
  }
  if (yearFrom !== undefined && year < yearFrom) {
    return false;
  }
  if (yearTo !== undefined && year > yearTo) {
    return false;
  }
  return true;
}

function sortResults(items: SearchResultItem[], sort: SortOption): SearchResultItem[] {
  const copy = [...items];
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => {
        const yearDiff = (b.year ?? 0) - (a.year ?? 0);
        return yearDiff !== 0 ? yearDiff : a.title.localeCompare(b.title);
      });
    case 'oldest':
      return copy.sort((a, b) => {
        const yearDiff = (a.year ?? 9999) - (b.year ?? 9999);
        return yearDiff !== 0 ? yearDiff : a.title.localeCompare(b.title);
      });
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'title-desc':
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case 'most-cited':
      return copy.sort((a, b) => {
        const citeDiff = (b.citationsCount ?? 0) - (a.citationsCount ?? 0);
        if (citeDiff !== 0) {
          return citeDiff;
        }
        return b.relevanceScore - a.relevanceScore || a.title.localeCompare(b.title);
      });
    case 'relevance':
    default:
      return copy.sort((a, b) => {
        if (b.relevanceScore !== a.relevanceScore) {
          return b.relevanceScore - a.relevanceScore;
        }
        const citeDiff = (b.citationsCount ?? 0) - (a.citationsCount ?? 0);
        if (citeDiff !== 0) {
          return citeDiff;
        }
        const yearDiff = (b.year ?? 0) - (a.year ?? 0);
        return yearDiff !== 0 ? yearDiff : a.title.localeCompare(b.title);
      });
  }
}

export function searchCatalog(
  filters: Partial<SearchFilters>,
  sort: SortOption = 'relevance',
): SearchResultItem[] {
  const merged: SearchFilters = {
    ...DEFAULT_SEARCH_FILTERS,
    ...filters,
    scope: normalizeScope(filters.scope),
    yearFrom: sanitizeYearBound(filters.yearFrom),
    yearTo: sanitizeYearBound(filters.yearTo),
  };

  const tokens = tokenizeQuery(merged.query);
  const authorFilter = normalizeText(merged.authorQuery ?? '');
  const idFilter = normalizeText(merged.doiOrIsbnQuery ?? '');
  const subjectNames = getSubjectNameMap();
  const profileNames = getProfileNameMap();

  const results: SearchResultItem[] = [];
  const includeScope = (target: SearchScope) =>
    merged.scope === 'all' || merged.scope === target;

  // 1. Articles
  if (
    includeScope('articles') &&
    merged.bookTypes.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0 &&
    merged.locations.length === 0
  ) {
    for (const article of ARTICLES) {
      if (
        merged.subjects.length > 0 &&
        !article.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.accessModels.length > 0 &&
        !merged.accessModels.includes(article.accessModel)
      ) {
        continue;
      }
      if (
        merged.articleTypes.length > 0 &&
        !merged.articleTypes.includes(article.articleType)
      ) {
        continue;
      }
      if (
        merged.journalSlugs.length > 0 &&
        !merged.journalSlugs.includes(article.journalSlug)
      ) {
        continue;
      }
      if (!matchesYearBounds(article.year, merged.yearFrom, merged.yearTo)) {
        continue;
      }
      if (!matchesLetter(article.title, merged.letter)) {
        continue;
      }
      if (
        authorFilter &&
        !article.authors.some(
          (a) =>
            a.name.toLowerCase().includes(authorFilter) ||
            a.affiliation.toLowerCase().includes(authorFilter),
        )
      ) {
        continue;
      }
      if (idFilter && !article.sampleDoi.toLowerCase().includes(idFilter)) {
        continue;
      }

      const subjectLabels = article.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: article.title,
        identifiers: [article.sampleDoi],
        keywords: article.keywords,
        authors: article.authors.map((a) => `${a.name} ${a.affiliation}`),
        container: `${article.journalTitle} ${article.journalSlug} ${article.articleType}`,
        subjects: [...subjectLabels, ...article.subjectSlugs],
        body: article.abstract,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'article',
        id: article.id,
        slug: article.slug,
        url: `/articles/${article.slug}`,
        title: article.title,
        subtitle: `${article.journalTitle} · Vol. ${article.volume}, Issue ${article.issue} (${article.year})`,
        snippet: article.abstract,
        year: article.year,
        accessModel: article.accessModel,
        badgeLabel: article.articleType,
        subjectSlugs: article.subjectSlugs,
        citationsCount: article.metrics.citations,
        relevanceScore: score,
      });
    }
  }

  // 2. Journals
  if (
    includeScope('journals') &&
    merged.articleTypes.length === 0 &&
    merged.bookTypes.length === 0 &&
    merged.locations.length === 0
  ) {
    for (const journal of JOURNALS) {
      if (
        merged.subjects.length > 0 &&
        !journal.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.accessModels.length > 0 &&
        !merged.accessModels.includes(journal.accessModel)
      ) {
        continue;
      }
      if (
        merged.journalSlugs.length > 0 &&
        !merged.journalSlugs.includes(journal.slug)
      ) {
        continue;
      }
      if (
        merged.publicationTypes.length > 0 &&
        !merged.publicationTypes.includes(journal.publicationType)
      ) {
        continue;
      }
      if (
        merged.frequencies.length > 0 &&
        !merged.frequencies.includes(journal.frequency)
      ) {
        continue;
      }
      if (merged.yearFrom !== undefined || merged.yearTo !== undefined) {
        continue;
      }
      if (!matchesLetter(journal.title, merged.letter)) {
        continue;
      }

      const boardAuthors = [
        profileNames.get(journal.editorInChiefSlug) ?? '',
        ...journal.editorialBoardSlugs.map((slug) => profileNames.get(slug) ?? ''),
      ].filter(Boolean);

      if (
        authorFilter &&
        !boardAuthors.some((entry) => entry.toLowerCase().includes(authorFilter))
      ) {
        continue;
      }
      if (
        idFilter &&
        !`${journal.sampleIssnPrint} ${journal.sampleIssnOnline}`
          .toLowerCase()
          .includes(idFilter)
      ) {
        continue;
      }

      const subjectLabels = journal.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: journal.title,
        identifiers: [journal.sampleIssnPrint, journal.sampleIssnOnline, journal.abbreviation],
        keywords: journal.aimsAndScope,
        authors: boardAuthors,
        container: `${journal.publicationType} ${journal.frequency}`,
        subjects: [...subjectLabels, ...journal.subjectSlugs],
        body: journal.description,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'journal',
        id: journal.id,
        slug: journal.slug,
        url: `/journals/${journal.slug}`,
        title: journal.title,
        subtitle: `${journal.publicationType} · ${journal.frequency} · Sample ISSN: ${journal.sampleIssnOnline}`,
        snippet: journal.description,
        accessModel: journal.accessModel,
        badgeLabel: journal.publicationType,
        subjectSlugs: journal.subjectSlugs,
        relevanceScore: score,
      });
    }
  }

  // 3. Books
  if (
    includeScope('books') &&
    merged.articleTypes.length === 0 &&
    merged.journalSlugs.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0 &&
    merged.locations.length === 0
  ) {
    for (const book of BOOKS) {
      if (
        merged.subjects.length > 0 &&
        !book.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.accessModels.length > 0 &&
        !merged.accessModels.includes(book.accessModel)
      ) {
        continue;
      }
      if (merged.bookTypes.length > 0 && !merged.bookTypes.includes(book.bookType)) {
        continue;
      }
      if (!matchesYearBounds(book.year, merged.yearFrom, merged.yearTo)) {
        continue;
      }
      if (!matchesLetter(book.title, merged.letter)) {
        continue;
      }
      if (
        authorFilter &&
        !book.authors.some(
          (a) =>
            a.name.toLowerCase().includes(authorFilter) ||
            a.affiliation.toLowerCase().includes(authorFilter),
        )
      ) {
        continue;
      }
      const bookIds = [
        book.sampleDoi,
        book.sampleIsbn,
        ...book.formats.map((fmt) => fmt.sampleIsbn),
      ];
      if (idFilter && !bookIds.some((id) => id.toLowerCase().includes(idFilter))) {
        continue;
      }

      const subjectLabels = book.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: `${book.title} ${book.subtitle}`,
        identifiers: bookIds,
        keywords: book.keyFeatures,
        authors: book.authors.map((a) => `${a.name} ${a.affiliation}`),
        container: `${book.bookType} ${book.seriesName ?? ''}`,
        subjects: [...subjectLabels, ...book.subjectSlugs],
        body: book.synopsis,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'book',
        id: book.id,
        slug: book.slug,
        url: `/books/${book.slug}`,
        title: book.title,
        subtitle: `${book.bookType} · ${book.edition} (${book.year}) · Sample ISBN: ${book.sampleIsbn}`,
        snippet: book.synopsis,
        year: book.year,
        accessModel: book.accessModel,
        badgeLabel: book.bookType,
        subjectSlugs: book.subjectSlugs,
        citationsCount: book.metrics.citations,
        relevanceScore: score,
      });
    }
  }

  // 4. Book Chapters
  if (
    includeScope('chapters') &&
    merged.articleTypes.length === 0 &&
    merged.bookTypes.length === 0 &&
    merged.journalSlugs.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0 &&
    merged.locations.length === 0
  ) {
    for (const chapter of BOOK_CHAPTERS) {
      if (
        merged.subjects.length > 0 &&
        !chapter.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.accessModels.length > 0 &&
        !merged.accessModels.includes(chapter.accessModel)
      ) {
        continue;
      }
      if (!matchesYearBounds(chapter.year, merged.yearFrom, merged.yearTo)) {
        continue;
      }
      if (!matchesLetter(chapter.title, merged.letter)) {
        continue;
      }
      if (
        authorFilter &&
        !chapter.authors.some(
          (a) =>
            a.name.toLowerCase().includes(authorFilter) ||
            a.affiliation.toLowerCase().includes(authorFilter),
        )
      ) {
        continue;
      }
      if (idFilter && !chapter.sampleDoi.toLowerCase().includes(idFilter)) {
        continue;
      }

      const subjectLabels = chapter.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: chapter.title,
        identifiers: [chapter.sampleDoi],
        keywords: chapter.keywords,
        authors: chapter.authors.map((a) => `${a.name} ${a.affiliation}`),
        container: chapter.bookTitle,
        subjects: [...subjectLabels, ...chapter.subjectSlugs],
        body: chapter.abstract,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'chapter',
        id: chapter.id,
        slug: chapter.slug,
        url: `/chapters/${chapter.slug}`,
        title: chapter.title,
        subtitle: `${chapter.bookTitle} · Chapter ${chapter.chapterNumber} (${chapter.year})`,
        snippet: chapter.abstract,
        year: chapter.year,
        accessModel: chapter.accessModel,
        badgeLabel: 'Book Chapter',
        subjectSlugs: chapter.subjectSlugs,
        relevanceScore: score,
      });
    }
  }

  // 5. Conference Proceedings
  if (
    includeScope('proceedings') &&
    merged.articleTypes.length === 0 &&
    merged.bookTypes.length === 0 &&
    merged.journalSlugs.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0
  ) {
    for (const proc of PROCEEDINGS) {
      if (
        merged.subjects.length > 0 &&
        !proc.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.accessModels.length > 0 &&
        !merged.accessModels.includes(proc.accessModel)
      ) {
        continue;
      }
      if (
        merged.locations.length > 0 &&
        !merged.locations.some(
          (loc) => proc.location.toLowerCase() === loc.toLowerCase(),
        )
      ) {
        continue;
      }
      if (!matchesYearBounds(proc.year, merged.yearFrom, merged.yearTo)) {
        continue;
      }
      if (!matchesLetter(proc.title, merged.letter)) {
        continue;
      }

      const procPeople = [
        ...proc.editors.map((e) => `${e.name} ${e.affiliation}`),
        ...proc.papers.flatMap((p) =>
          p.authors.map((a) => `${a.name} ${a.affiliation}`),
        ),
      ];
      if (
        authorFilter &&
        !procPeople.some((entry) => entry.toLowerCase().includes(authorFilter))
      ) {
        continue;
      }

      const procIds = [
        proc.sampleDoi,
        proc.sampleIsbn,
        ...proc.papers.map((p) => p.sampleDoi),
      ];
      if (idFilter && !procIds.some((id) => id.toLowerCase().includes(idFilter))) {
        continue;
      }

      const subjectLabels = proc.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: `${proc.title} ${proc.acronym}`,
        identifiers: procIds,
        keywords: proc.papers.map((p) => `${p.title} ${p.track}`),
        authors: procPeople,
        container: `${proc.conferenceName} ${proc.location}`,
        subjects: [...subjectLabels, ...proc.subjectSlugs],
        body: proc.overview,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'proceedings',
        id: proc.id,
        slug: proc.slug,
        url: `/proceedings/${proc.slug}`,
        title: proc.title,
        subtitle: `${proc.acronym} · ${proc.location} (${proc.year})`,
        snippet: proc.overview,
        year: proc.year,
        accessModel: proc.accessModel,
        badgeLabel: 'Conference Proceedings',
        subjectSlugs: proc.subjectSlugs,
        relevanceScore: score,
      });
    }
  }

  // 6. Authors & Editorial Profiles
  if (
    includeScope('authors') &&
    merged.accessModels.length === 0 &&
    merged.articleTypes.length === 0 &&
    merged.bookTypes.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0 &&
    merged.yearFrom === undefined &&
    merged.yearTo === undefined
  ) {
    for (const profile of RESEARCHER_PROFILES) {
      if (
        merged.subjects.length > 0 &&
        !profile.subjectSlugs.some((slug) => merged.subjects.includes(slug))
      ) {
        continue;
      }
      if (
        merged.journalSlugs.length > 0 &&
        !profile.journalSlugs.some((slug) => merged.journalSlugs.includes(slug))
      ) {
        continue;
      }
      if (
        merged.locations.length > 0 &&
        !merged.locations.some(
          (loc) => profile.country.toLowerCase() === loc.toLowerCase(),
        )
      ) {
        continue;
      }
      if (!matchesLetter(profile.name, merged.letter)) {
        continue;
      }
      if (
        authorFilter &&
        !profile.name.toLowerCase().includes(authorFilter) &&
        !profile.affiliation.toLowerCase().includes(authorFilter)
      ) {
        continue;
      }
      if (idFilter && !profile.orcidDemo.toLowerCase().includes(idFilter)) {
        continue;
      }

      const subjectLabels = profile.subjectSlugs.map(
        (slug) => subjectNames.get(slug) ?? slug,
      );
      const score = computeQueryScore(merged.query, tokens, {
        title: profile.name,
        identifiers: [profile.orcidDemo],
        keywords: profile.researchInterests,
        authors: [profile.name, profile.affiliation, profile.country],
        container: `${profile.roleTitle} ${profile.boardRole ?? ''}`,
        subjects: [...subjectLabels, ...profile.subjectSlugs],
        body: profile.bio,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'author',
        id: profile.slug,
        slug: profile.slug,
        url: `/authors/${profile.slug}`,
        title: profile.name,
        subtitle: `${profile.roleTitle} · ${profile.affiliation}`,
        snippet: profile.bio,
        badgeLabel: profile.boardRole ?? 'Researcher Profile',
        subjectSlugs: profile.subjectSlugs,
        citationsCount: profile.metricsDemo.citationsCount,
        relevanceScore: score,
      });
    }
  }

  // 7. Subjects / Topics
  if (
    includeScope('topics') &&
    merged.accessModels.length === 0 &&
    merged.articleTypes.length === 0 &&
    merged.bookTypes.length === 0 &&
    merged.journalSlugs.length === 0 &&
    merged.publicationTypes.length === 0 &&
    merged.frequencies.length === 0 &&
    merged.locations.length === 0 &&
    merged.yearFrom === undefined &&
    merged.yearTo === undefined &&
    !authorFilter &&
    !idFilter
  ) {
    for (const subject of SUBJECTS) {
      if (merged.subjects.length > 0 && !merged.subjects.includes(subject.slug)) {
        continue;
      }
      if (!matchesLetter(subject.name, merged.letter)) {
        continue;
      }

      const score = computeQueryScore(merged.query, tokens, {
        title: subject.name,
        keywords: subject.keyThemes,
        subjects: [subject.name, subject.slug],
        body: `${subject.shortDescription} ${subject.overview}`,
      });

      if (score <= 0) {
        continue;
      }

      results.push({
        entityType: 'subject',
        id: subject.slug,
        slug: subject.slug,
        url: `/subjects/${subject.slug}`,
        title: subject.name,
        subtitle: `Subject Portal · ${subject.keyThemes.slice(0, 3).join(' · ')}`,
        snippet: subject.shortDescription,
        badgeLabel: 'Subject Portal',
        subjectSlugs: [subject.slug],
        relevanceScore: score,
      });
    }
  }

  return sortResults(results, sort);
}

export function getSearchSuggestions(
  query: string,
  limit = 8,
): SearchSuggestion[] {
  const normalized = normalizeText(query);
  if (!normalized) {
    return [];
  }
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 8;

  interface ScoredSuggestion extends SearchSuggestion {
    score: number;
  }

  const candidates: ScoredSuggestion[] = [];
  const seenUrls = new Set<string>();

  const pushCandidate = (
    label: string,
    category: string,
    to: string,
    matchText: string,
    baseBoost = 0,
  ) => {
    if (seenUrls.has(to)) {
      return;
    }
    const lowerLabel = label.toLowerCase();
    const lowerMatch = matchText.toLowerCase();
    if (!lowerLabel.includes(normalized) && !lowerMatch.includes(normalized)) {
      return;
    }
    let score = baseBoost;
    if (lowerLabel === normalized) {
      score += 100;
    } else if (lowerLabel.startsWith(normalized)) {
      score += 60;
    } else if (lowerLabel.includes(normalized)) {
      score += 35;
    } else {
      score += 15;
    }
    seenUrls.add(to);
    candidates.push({ label, category, to, score });
  };

  for (const subject of SUBJECTS) {
    pushCandidate(
      subject.name,
      'Topic',
      `/subjects/${subject.slug}`,
      `${subject.name} ${subject.keyThemes.join(' ')}`,
      20,
    );
  }

  for (const journal of JOURNALS) {
    pushCandidate(
      journal.title,
      'Journal',
      `/journals/${journal.slug}`,
      `${journal.title} ${journal.abbreviation} ${journal.sampleIssnOnline}`,
      15,
    );
  }

  for (const article of ARTICLES) {
    pushCandidate(
      article.title,
      'Article',
      `/articles/${article.slug}`,
      `${article.title} ${article.sampleDoi} ${article.keywords.join(' ')}`,
      10,
    );
  }

  for (const book of BOOKS) {
    pushCandidate(
      book.title,
      'Book',
      `/books/${book.slug}`,
      `${book.title} ${book.subtitle} ${book.sampleIsbn} ${book.sampleDoi}`,
      10,
    );
  }

  for (const chapter of BOOK_CHAPTERS) {
    pushCandidate(
      chapter.title,
      'Book Chapter',
      `/chapters/${chapter.slug}`,
      `${chapter.title} ${chapter.sampleDoi} ${chapter.keywords.join(' ')}`,
      5,
    );
  }

  for (const proc of PROCEEDINGS) {
    pushCandidate(
      proc.title,
      'Proceedings',
      `/proceedings/${proc.slug}`,
      `${proc.title} ${proc.acronym} ${proc.conferenceName} ${proc.sampleDoi}`,
      5,
    );
  }

  for (const profile of RESEARCHER_PROFILES) {
    pushCandidate(
      profile.name,
      'Author',
      `/authors/${profile.slug}`,
      `${profile.name} ${profile.affiliation} ${profile.researchInterests.join(' ')}`,
      12,
    );
  }

  return candidates
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
    .slice(0, safeLimit)
    .map(({ label, category, to }) => ({ label, category, to }));
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  items: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
} {
  const safePageSize =
    Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 10;
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Number.isFinite(page) ? Math.floor(page) : 1;
  const currentPage = Math.min(Math.max(1, safePage), totalPages);
  const startIndex = (currentPage - 1) * safePageSize;

  return {
    items: items.slice(startIndex, startIndex + safePageSize),
    currentPage,
    totalPages,
    totalItems,
    pageSize: safePageSize,
  };
}

export function filterBooks(
  filters: {
    query?: string;
    subjects?: SubjectSlug[];
    bookTypes?: BookType[];
    accessModels?: AccessModel[];
    yearFrom?: number;
    yearTo?: number;
    maxPriceUsd?: number;
  },
  sort: SortOption = 'relevance',
): Book[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  const tokens = tokenizeQuery(q);

  const matched = BOOKS.filter((book) => {
    if (
      filters.subjects &&
      filters.subjects.length > 0 &&
      !filters.subjects.some((s) => book.subjectSlugs.includes(s))
    ) {
      return false;
    }
    if (
      filters.bookTypes &&
      filters.bookTypes.length > 0 &&
      !filters.bookTypes.includes(book.bookType)
    ) {
      return false;
    }
    if (
      filters.accessModels &&
      filters.accessModels.length > 0 &&
      !filters.accessModels.includes(book.accessModel)
    ) {
      return false;
    }
    if (filters.yearFrom !== undefined && book.year < filters.yearFrom) {
      return false;
    }
    if (filters.yearTo !== undefined && book.year > filters.yearTo) {
      return false;
    }
    if (
      filters.maxPriceUsd !== undefined &&
      !book.formats.some((fmt) => fmt.samplePriceUsd <= filters.maxPriceUsd!)
    ) {
      return false;
    }
    if (tokens.length > 0) {
      const score = computeQueryScore(q, tokens, {
        title: `${book.title} ${book.subtitle}`,
        identifiers: [book.sampleIsbn, book.sampleDoi],
        authors: book.authors.map((a) => a.name),
        container: book.seriesName ?? '',
        subjects: book.subjectSlugs,
        body: book.synopsis,
      });
      if (score <= 0) return false;
    }
    return true;
  });

  const sorted = [...matched];
  if (sort === 'newest') {
    sorted.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  } else if (sort === 'oldest') {
    sorted.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  } else if (sort === 'title-asc') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'title-desc') {
    sorted.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === 'most-cited') {
    sorted.sort((a, b) => b.metrics.citations - a.metrics.citations);
  }
  return sorted;
}

export function filterJournals(
  filters: {
    query?: string;
    letter?: string;
    subjects?: SubjectSlug[];
    publicationTypes?: Journal['publicationType'][];
    accessModels?: AccessModel[];
    frequencies?: Journal['frequency'][];
  },
  sort: SortOption = 'title-asc',
): Journal[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  const tokens = tokenizeQuery(q);

  const matched = JOURNALS.filter((journal) => {
    if (!matchesLetter(journal.title, filters.letter)) {
      return false;
    }
    if (
      filters.subjects &&
      filters.subjects.length > 0 &&
      !filters.subjects.some((s) => journal.subjectSlugs.includes(s))
    ) {
      return false;
    }
    if (
      filters.publicationTypes &&
      filters.publicationTypes.length > 0 &&
      !filters.publicationTypes.includes(journal.publicationType)
    ) {
      return false;
    }
    if (
      filters.accessModels &&
      filters.accessModels.length > 0 &&
      !filters.accessModels.includes(journal.accessModel)
    ) {
      return false;
    }
    if (
      filters.frequencies &&
      filters.frequencies.length > 0 &&
      !filters.frequencies.includes(journal.frequency)
    ) {
      return false;
    }
    if (tokens.length > 0) {
      const score = computeQueryScore(q, tokens, {
        title: `${journal.title} ${journal.abbreviation}`,
        identifiers: [journal.sampleIssnPrint, journal.sampleIssnOnline],
        subjects: journal.subjectSlugs,
        body: journal.description,
      });
      if (score <= 0) return false;
    }
    return true;
  });

  const sorted = [...matched];
  if (sort === 'title-desc') {
    sorted.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === 'newest') {
    sorted.sort((a, b) => b.foundedYear - a.foundedYear);
  } else if (sort === 'oldest') {
    sorted.sort((a, b) => a.foundedYear - b.foundedYear);
  } else if (sort === 'relevance') {
    sorted.sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.title.localeCompare(b.title),
    );
  } else {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }
  return sorted;
}
