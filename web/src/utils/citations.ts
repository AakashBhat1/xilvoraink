import type { CitationFormat, CitationInput } from '../types/search';

const DEMO_BASE_URL = 'https://demo.xilvora.ink';
const DEFAULT_PUBLISHER = 'Xilvora Ink (Demonstration Publisher)';

interface ParsedName {
  given: string;
  family: string;
}

function stripTitlePrefix(name: string): string {
  return name.replace(/^(Prof\.|Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
}

function parseAuthorName(rawName: string): ParsedName {
  const cleaned = stripTitlePrefix(rawName);
  if (!cleaned) {
    return { given: '', family: 'Xilvora Editorial' };
  }
  if (cleaned.includes(',')) {
    const [familyPart, ...rest] = cleaned.split(',');
    return {
      family: familyPart.trim(),
      given: rest.join(' ').trim(),
    };
  }
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return { given: '', family: parts[0] };
  }
  const family = parts[parts.length - 1];
  const given = parts.slice(0, -1).join(' ');
  return { given, family };
}

function toInitials(given: string, withDots = true): string {
  if (!given) {
    return '';
  }
  return given
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}${withDots ? '.' : ''}`)
    .join(withDots ? ' ' : '');
}

function buildDemoUrl(urlPath: string): string {
  const normalized = urlPath.startsWith('/') ? urlPath : `/${urlPath}`;
  return `${DEMO_BASE_URL}${normalized}`;
}

function formatAuthorsApa(authors: string[]): string {
  const list = authors.length > 0 ? authors : ['Xilvora Ink Editorial'];
  const formatted = list.map((name) => {
    const { given, family } = parseAuthorName(name);
    const initials = toInitials(given, true);
    return initials ? `${family}, ${initials}` : family;
  });
  if (formatted.length === 1) {
    return formatted[0];
  }
  if (formatted.length <= 20) {
    return `${formatted.slice(0, -1).join(', ')}, & ${formatted[formatted.length - 1]}`;
  }
  return `${formatted.slice(0, 19).join(', ')}, ... ${formatted[formatted.length - 1]}`;
}

function formatAuthorsMla(authors: string[]): string {
  const list = authors.length > 0 ? authors : ['Xilvora Ink Editorial'];
  const first = parseAuthorName(list[0]);
  const firstStr = first.given ? `${first.family}, ${first.given}` : first.family;
  if (list.length === 1) {
    return firstStr;
  }
  if (list.length === 2) {
    const second = stripTitlePrefix(list[1]);
    return `${firstStr}, and ${second}`;
  }
  return `${firstStr}, et al.`;
}

function formatAuthorsChicago(authors: string[]): string {
  const list = authors.length > 0 ? authors : ['Xilvora Ink Editorial'];
  const first = parseAuthorName(list[0]);
  const firstStr = first.given ? `${first.family}, ${first.given}` : first.family;
  if (list.length === 1) {
    return firstStr;
  }
  if (list.length === 2) {
    return `${firstStr}, and ${stripTitlePrefix(list[1])}`;
  }
  if (list.length === 3) {
    return `${firstStr}, ${stripTitlePrefix(list[1])}, and ${stripTitlePrefix(list[2])}`;
  }
  return `${firstStr}, et al.`;
}

function formatAuthorsIeee(authors: string[]): string {
  const list = authors.length > 0 ? authors : ['Xilvora Ink Editorial'];
  const formatted = list.map((name) => {
    const { given, family } = parseAuthorName(name);
    const initials = toInitials(given, true);
    return initials ? `${initials} ${family}` : family;
  });
  if (formatted.length === 1) {
    return formatted[0];
  }
  if (formatted.length === 2) {
    return `${formatted[0]} and ${formatted[1]}`;
  }
  if (formatted.length <= 6) {
    return `${formatted.slice(0, -1).join(', ')}, and ${formatted[formatted.length - 1]}`;
  }
  return `${formatted[0]} et al.`;
}

function buildBibtexKey(item: CitationInput): string {
  const firstAuthor = parseAuthorName(item.authors[0] ?? 'xilvora');
  const authorToken = firstAuthor.family.toLowerCase().replace(/[^a-z0-9]/g, '') || 'xilvora';
  const titleWord =
    item.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .find((word) => word.length > 3) ?? 'work';
  return `${authorToken}${item.year}${titleWord}`;
}

function escapeBibtex(value: string): string {
  return value.replace(/([{}])/g, '\\$1');
}

function formatBibtexEntry(item: CitationInput): string {
  const demoUrl = buildDemoUrl(item.urlPath);
  const key = buildBibtexKey(item);
  const entryType =
    item.entityType === 'article'
      ? 'article'
      : item.entityType === 'chapter'
        ? 'incollection'
        : item.entityType === 'proceedings'
          ? 'proceedings'
          : 'book';

  const authorsValue = (item.authors.length > 0 ? item.authors : ['Xilvora Ink Editorial'])
    .map((name) => {
      const { given, family } = parseAuthorName(name);
      return given ? `${family}, ${given}` : family;
    })
    .join(' and ');

  const lines: string[] = [`@${entryType}{${key},`];
  if (item.entityType === 'proceedings') {
    lines.push(`  editor    = {${escapeBibtex(authorsValue)}},`);
  } else {
    lines.push(`  author    = {${escapeBibtex(authorsValue)}},`);
  }
  lines.push(`  title     = {${escapeBibtex(item.title)}},`);

  if (item.entityType === 'article' && item.journalOrBookTitle) {
    lines.push(`  journal   = {${escapeBibtex(item.journalOrBookTitle)}},`);
  } else if (item.entityType === 'chapter' && item.journalOrBookTitle) {
    lines.push(`  booktitle = {${escapeBibtex(item.journalOrBookTitle)}},`);
  } else if (item.entityType === 'proceedings' && item.journalOrBookTitle) {
    lines.push(`  series    = {${escapeBibtex(item.journalOrBookTitle)}},`);
  }

  lines.push(`  year      = {${item.year}},`);
  if (item.volume !== undefined) {
    lines.push(`  volume    = {${item.volume}},`);
  }
  if (item.issue !== undefined) {
    lines.push(`  number    = {${item.issue}},`);
  }
  if (item.pages) {
    lines.push(`  pages     = {${item.pages.replace(/-/g, '--')}},`);
  }
  lines.push(`  publisher = {${escapeBibtex(item.publisher ?? DEFAULT_PUBLISHER)}},`);
  if (item.sampleIsbn) {
    lines.push(`  isbn      = {${escapeBibtex(item.sampleIsbn)}},`);
  }
  lines.push(`  doi       = {${escapeBibtex(item.sampleDoi)}},`);
  lines.push(`  url       = {${demoUrl}},`);
  lines.push(
    `  note      = {Sample DOI (Demonstration): ${escapeBibtex(item.sampleDoi)} | Demonstration URL: ${demoUrl}}`,
  );
  lines.push('}');
  return lines.join('\n');
}

export function formatCitation(item: CitationInput, format: CitationFormat): string {
  const demoUrl = buildDemoUrl(item.urlPath);
  const publisher = item.publisher ?? DEFAULT_PUBLISHER;
  const doiNotice = `Sample DOI (Demo): ${item.sampleDoi}`;
  const urlNotice = `Demo URL: ${demoUrl}`;

  if (format === 'BibTeX') {
    return formatBibtexEntry(item);
  }

  if (format === 'APA') {
    const authors = formatAuthorsApa(item.authors);
    if (item.entityType === 'article') {
      const volIssue =
        item.volume !== undefined
          ? `, ${item.volume}${item.issue !== undefined ? `(${item.issue})` : ''}`
          : '';
      const pages = item.pages ? `, ${item.pages}` : '';
      const container = item.journalOrBookTitle ? ` ${item.journalOrBookTitle}${volIssue}${pages}.` : '';
      return `${authors} (${item.year}). ${item.title}.${container} ${doiNotice}. ${urlNotice}`;
    }
    if (item.entityType === 'chapter') {
      const container = item.journalOrBookTitle
        ? ` In ${item.journalOrBookTitle}${item.pages ? ` (pp. ${item.pages})` : ''}.`
        : '';
      return `${authors} (${item.year}). ${item.title}.${container} ${publisher}. ${doiNotice}. ${urlNotice}`;
    }
    return `${authors} (${item.year}). ${item.title}. ${publisher}. ${doiNotice}. ${urlNotice}`;
  }

  if (format === 'MLA') {
    const authors = formatAuthorsMla(item.authors);
    if (item.entityType === 'article') {
      const parts = [
        item.journalOrBookTitle,
        item.volume !== undefined ? `vol. ${item.volume}` : undefined,
        item.issue !== undefined ? `no. ${item.issue}` : undefined,
        String(item.year),
        item.pages ? `pp. ${item.pages}` : undefined,
      ]
        .filter(Boolean)
        .join(', ');
      return `${authors}. "${item.title}." ${parts ? `${parts}, ` : ''}${doiNotice}, ${urlNotice}.`;
    }
    if (item.entityType === 'chapter') {
      const container = item.journalOrBookTitle ? `${item.journalOrBookTitle}, ` : '';
      const pages = item.pages ? `, pp. ${item.pages}` : '';
      return `${authors}. "${item.title}." ${container}${publisher}, ${item.year}${pages}. ${doiNotice}. ${urlNotice}.`;
    }
    return `${authors}. ${item.title}. ${publisher}, ${item.year}. ${doiNotice}. ${urlNotice}.`;
  }

  if (format === 'Chicago') {
    const authors = formatAuthorsChicago(item.authors);
    if (item.entityType === 'article') {
      const volIssue =
        item.volume !== undefined
          ? ` ${item.volume}${item.issue !== undefined ? `, no. ${item.issue}` : ''}`
          : '';
      const pages = item.pages ? `: ${item.pages}` : '';
      const container = item.journalOrBookTitle
        ? ` ${item.journalOrBookTitle}${volIssue} (${item.year})${pages}.`
        : ` (${item.year}).`;
      return `${authors}. "${item.title}."${container} ${doiNotice}. ${urlNotice}.`;
    }
    if (item.entityType === 'chapter') {
      const container = item.journalOrBookTitle ? ` In ${item.journalOrBookTitle}` : '';
      const pages = item.pages ? `, ${item.pages}` : '';
      return `${authors}. "${item.title}."${container}${pages}. ${publisher}, ${item.year}. ${doiNotice}. ${urlNotice}.`;
    }
    return `${authors}. ${item.title}. ${publisher}, ${item.year}. ${doiNotice}. ${urlNotice}.`;
  }

  // IEEE
  const ieeeAuthors = formatAuthorsIeee(item.authors);
  if (item.entityType === 'article') {
    const details = [
      item.journalOrBookTitle,
      item.volume !== undefined ? `vol. ${item.volume}` : undefined,
      item.issue !== undefined ? `no. ${item.issue}` : undefined,
      item.pages ? `pp. ${item.pages}` : undefined,
      String(item.year),
    ]
      .filter(Boolean)
      .join(', ');
    return `${ieeeAuthors}, "${item.title}," ${details ? `${details}, ` : ''}${doiNotice} (${urlNotice}).`;
  }
  if (item.entityType === 'chapter') {
    const container = item.journalOrBookTitle ? `in ${item.journalOrBookTitle}, ` : '';
    const pages = item.pages ? `, pp. ${item.pages}` : '';
    return `${ieeeAuthors}, "${item.title}," ${container}${publisher}, ${item.year}${pages}, ${doiNotice} (${urlNotice}).`;
  }
  return `${ieeeAuthors}, ${item.title}. ${publisher}, ${item.year}, ${doiNotice} (${urlNotice}).`;
}

export function generateBibtexFile(item: CitationInput): string {
  const header = [
    '% Xilvora Ink — Demonstration BibTeX Citation Export',
    '% Notice: Contains Sample DOI and Demonstration URL (https://demo.xilvora.ink) only.',
    '',
  ].join('\n');
  return `${header}${formatBibtexEntry(item)}\n`;
}

export function generateRisFile(item: CitationInput): string {
  const demoUrl = buildDemoUrl(item.urlPath);
  const ty =
    item.entityType === 'article'
      ? 'JOUR'
      : item.entityType === 'chapter'
        ? 'CHAP'
        : item.entityType === 'proceedings'
          ? 'CONF'
          : 'BOOK';

  const lines: string[] = [`TY  - ${ty}`];
  lines.push(`TI  - ${item.title}`);

  const authors = item.authors.length > 0 ? item.authors : ['Xilvora Ink Editorial'];
  for (const rawName of authors) {
    const { given, family } = parseAuthorName(rawName);
    const formatted = given ? `${family}, ${given}` : family;
    lines.push(item.entityType === 'proceedings' ? `ED  - ${formatted}` : `AU  - ${formatted}`);
  }

  lines.push(`PY  - ${item.year}`);
  if (item.publishedDate) {
    lines.push(`DA  - ${item.publishedDate}`);
  }
  if (item.journalOrBookTitle) {
    lines.push(item.entityType === 'article' ? `JO  - ${item.journalOrBookTitle}` : `T2  - ${item.journalOrBookTitle}`);
  }
  if (item.volume !== undefined) {
    lines.push(`VL  - ${item.volume}`);
  }
  if (item.issue !== undefined) {
    lines.push(`IS  - ${item.issue}`);
  }
  if (item.pages) {
    const [sp, ep] = item.pages.split(/[-–—]/).map((part) => part.trim());
    if (sp) {
      lines.push(`SP  - ${sp}`);
    }
    if (ep) {
      lines.push(`EP  - ${ep}`);
    }
  }
  lines.push(`PB  - ${item.publisher ?? DEFAULT_PUBLISHER}`);
  if (item.sampleIsbn) {
    lines.push(`SN  - ${item.sampleIsbn}`);
  }
  lines.push(`DO  - ${item.sampleDoi}`);
  lines.push(`UR  - ${demoUrl}`);
  lines.push(
    `N1  - Sample DOI (Demonstration): ${item.sampleDoi} | Demonstration URL: ${demoUrl}`,
  );
  lines.push('ER  - ');
  return `${lines.join('\n')}\n`;
}
