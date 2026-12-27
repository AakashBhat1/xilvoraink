import { ARTICLES } from './data/articles';
import { BOOK_CHAPTERS, BOOK_SERIES, BOOKS } from './data/books';
import { COLLECTIONS } from './data/collections';
import { ACADEMIC_EVENTS, type AcademicEventSeed } from './data/events';
import { JOURNALS } from './data/journals';
import { NEWS_ITEMS } from './data/news';
import { PLATFORM_FAQS, POLICY_DOCUMENTS } from './data/policies';
import { PROCEEDINGS } from './data/proceedings';
import { RESEARCHER_PROFILES } from './data/profiles';
import { CALLS_FOR_PAPERS, SPECIAL_ISSUES } from './data/specialIssues';
import { SUBJECTS } from './data/subjects';
import type { CatalogueRecord, CatalogueResource } from '@xilvoraink/contracts';

export type CatalogueSeedData = {
  readonly [R in CatalogueResource]: readonly (R extends 'events'
    ? AcademicEventSeed
    : CatalogueRecord<R>)[];
};

/** The demonstration catalogue. Every record is stored with `is_demo = true`. */
export const DEMO_CATALOGUE: CatalogueSeedData = {
  subjects: SUBJECTS,
  people: RESEARCHER_PROFILES,
  journals: JOURNALS,
  articles: ARTICLES,
  books: BOOKS,
  chapters: BOOK_CHAPTERS,
  series: BOOK_SERIES,
  proceedings: PROCEEDINGS,
  'special-issues': SPECIAL_ISSUES,
  'calls-for-papers': CALLS_FOR_PAPERS,
  collections: COLLECTIONS,
  news: NEWS_ITEMS,
  events: ACADEMIC_EVENTS,
  policies: Object.values(POLICY_DOCUMENTS),
  faqs: PLATFORM_FAQS,
};
