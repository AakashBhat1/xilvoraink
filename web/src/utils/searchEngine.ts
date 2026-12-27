import type {
  AccessModel,
  Book,
  BookType,
  Journal,
  SubjectSlug,
} from '../types/publishing';
import type { SearchFilters, SortOption } from '../types/search';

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

export function paginate<T>(
  items: readonly T[],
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
  books: readonly Book[],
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

  const matched = books.filter((book) => {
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
  journals: readonly Journal[],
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

  const matched = journals.filter((journal) => {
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
