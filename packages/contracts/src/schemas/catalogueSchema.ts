import { z } from 'zod';

/**
 * Catalogue records exactly as the public API returns them. These schemas are the single source of
 * truth: the server's SQL views produce these shapes and the web app's types are inferred from them.
 */

const slug = z.string().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const ACCESS_MODELS = ['Open Access', 'Hybrid OA', 'Subscription'] as const;
export const ARTICLE_TYPES = [
  'Original Research',
  'Review Article',
  'Systematic Review',
  'Short Communication',
  'Case Study',
  'Editorial',
  'Perspective',
] as const;
export const BOOK_TYPES = [
  'Monograph',
  'Edited Volume',
  'Textbook',
  'Reference Work',
  'Handbook',
] as const;
export const SPECIAL_ISSUE_STATUSES = ['Active', 'Upcoming', 'Closed'] as const;
export const PUBLICATION_TYPES = [
  'Research Journal',
  'Review Journal',
  'Letters & Rapid Communications',
] as const;
export const JOURNAL_FREQUENCIES = ['Monthly', 'Bimonthly', 'Quarterly', 'Continuous'] as const;
export const CALL_URGENCIES = ['Closing Soon', 'Open', 'Upcoming', 'Closed'] as const;
export const SUBJECT_SLUGS = [
  'computer-science',
  'medicine',
  'engineering',
  'business',
  'humanities',
  'life-sciences',
  'law-policy',
  'earth-climate',
  'artificial-intelligence',
  'data-science',
  'robotics',
  'information-technology',
  'electronics',
  'mathematics',
  'physics',
  'chemistry',
  'materials-science',
  'environmental-science',
  'medical-and-health-sciences',
  'social-sciences',
  'business-and-management',
] as const;

export const accessModelSchema = z.enum(ACCESS_MODELS);
export const articleTypeSchema = z.enum(ARTICLE_TYPES);
export const bookTypeSchema = z.enum(BOOK_TYPES);
export const specialIssueStatusSchema = z.enum(SPECIAL_ISSUE_STATUSES);
export const publicationTypeSchema = z.enum(PUBLICATION_TYPES);
export const journalFrequencySchema = z.enum(JOURNAL_FREQUENCIES);
export const callUrgencySchema = z.enum(CALL_URGENCIES);
export const subjectSlugSchema = z.enum(SUBJECT_SLUGS);
const coverToneSchema = z.enum(['navy', 'blue', 'slate', 'teal']);
const subjectSlugsSchema = z.array(subjectSlugSchema);

export const subjectSchema = z.object({
  slug: subjectSlugSchema,
  name: z.string(),
  shortDescription: z.string(),
  overview: z.string(),
  keyThemes: z.array(z.string()),
  iconName: z.string(),
  /** Subjects whose records also appear on this subject's page, including itself. */
  relatedSlugs: subjectSlugsSchema,
  /** Live counts of published records in this subject and its related subjects. */
  demoCounts: z.object({
    journals: z.number().int().min(0),
    articles: z.number().int().min(0),
    books: z.number().int().min(0),
  }),
});

export const authorAffiliationSchema = z.object({
  authorSlug: slug,
  name: z.string(),
  affiliation: z.string(),
  orcidDemo: z.string().optional(),
  isCorresponding: z.boolean().optional(),
});

export const publicationHistorySchema = z.object({
  received: z.string(),
  revised: z.string(),
  accepted: z.string(),
  published: z.string(),
});

const articleSubsectionSchema = z.object({
  id: z.string(),
  heading: z.string(),
  paragraphs: z.array(z.string()),
});

export const articleSectionSchema = articleSubsectionSchema.extend({
  subsections: z.array(articleSubsectionSchema).optional(),
});

export const articleFigureSchema = z.object({
  id: z.string(),
  number: z.string(),
  caption: z.string(),
  altText: z.string(),
  diagramType: z.enum(['architecture', 'chart', 'network', 'matrix']),
});

export const articleTableSchema = z.object({
  id: z.string(),
  number: z.string(),
  caption: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

export const supplementaryItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  format: z.string(),
  sizeLabel: z.string(),
  description: z.string(),
});

export const articleMetricsSchema = z.object({
  views: z.number(),
  downloads: z.number(),
  citations: z.number(),
  altmetricScore: z.number(),
  isSimulated: z.literal(true),
  label: z.literal('Simulated Editorial Metric (Demo)'),
});

export const articleSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  articleType: articleTypeSchema,
  journalSlug: slug,
  journalTitle: z.string(),
  volume: z.number().int(),
  issue: z.number().int(),
  pages: z.string(),
  year: z.number().int(),
  publishedDate: isoDate,
  subjectSlugs: subjectSlugsSchema,
  accessModel: accessModelSchema,
  license: z.string(),
  sampleDoi: z.string(),
  authors: z.array(authorAffiliationSchema),
  abstract: z.string(),
  keywords: z.array(z.string()),
  history: publicationHistorySchema,
  sections: z.array(articleSectionSchema),
  figures: z.array(articleFigureSchema),
  tables: z.array(articleTableSchema),
  supplementary: z.array(supplementaryItemSchema),
  references: z.array(z.string()),
  metrics: articleMetricsSchema,
  specialIssueSlug: slug.optional(),
});

export const journalSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  abbreviation: z.string(),
  sampleIssnPrint: z.string(),
  sampleIssnOnline: z.string(),
  subjectSlugs: subjectSlugsSchema,
  publicationType: publicationTypeSchema,
  accessModel: accessModelSchema,
  frequency: journalFrequencySchema,
  foundedYear: z.number().int(),
  description: z.string(),
  aimsAndScope: z.array(z.string()),
  submissionGuidelinesSummary: z.array(z.string()),
  ethicsCharterSummary: z.array(z.string()),
  editorInChiefSlug: slug,
  editorialBoardSlugs: z.array(slug),
  sampleApcTier: z.string(),
  metrics: z.object({
    impactFactorStatus: z.literal('Not Assigned (Demo Dataset)'),
    citeScoreStatus: z.literal('Not Assigned (Demo Dataset)'),
    acceptanceRateLabel: z.string(),
    firstDecisionDays: z.number(),
    annualDownloadsLabel: z.string(),
    isSimulated: z.literal(true),
  }),
  featured: z.boolean().optional(),
  coverTone: coverToneSchema,
});

export const BOOK_FORMATS = ['Hardcover', 'Paperback', 'eBook (PDF/ePub)'] as const;

export const bookFormatSchema = z.object({
  format: z.enum(BOOK_FORMATS),
  samplePriceUsd: z.number().min(0),
  samplePriceLabel: z.string(),
  sampleIsbn: z.string(),
  availability: z.string(),
});

export const bookChapterSchema = z.object({
  id: z.string(),
  slug,
  bookSlug: slug,
  bookTitle: z.string(),
  chapterNumber: z.number().int(),
  title: z.string(),
  authors: z.array(authorAffiliationSchema),
  pages: z.string(),
  year: z.number().int(),
  subjectSlugs: subjectSlugsSchema,
  accessModel: accessModelSchema,
  sampleDoi: z.string(),
  abstract: z.string(),
  keywords: z.array(z.string()),
  previewExcerpt: z.string(),
});

export const bookSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  subtitle: z.string(),
  bookType: bookTypeSchema,
  seriesSlug: slug.optional(),
  seriesName: z.string().optional(),
  edition: z.string(),
  year: z.number().int(),
  publishedDate: isoDate,
  pagesCount: z.number().int(),
  language: z.string(),
  subjectSlugs: subjectSlugsSchema,
  accessModel: accessModelSchema,
  sampleIsbn: z.string(),
  sampleDoi: z.string(),
  authors: z.array(authorAffiliationSchema),
  synopsis: z.string(),
  keyFeatures: z.array(z.string()),
  formats: z.array(bookFormatSchema),
  chapters: z.array(bookChapterSchema),
  supplementary: z.array(supplementaryItemSchema),
  sampleReviews: z.array(
    z.object({ reviewer: z.string(), affiliation: z.string(), quote: z.string() }),
  ),
  metrics: z.object({
    downloads: z.number(),
    citations: z.number(),
    isSimulated: z.literal(true),
  }),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  coverTone: coverToneSchema,
});

export const bookSeriesSchema = z.object({
  slug,
  name: z.string(),
  issnDemo: z.string(),
  editors: z.array(z.string()),
  subjectSlugs: subjectSlugsSchema,
  description: z.string(),
});

export const proceedingsPaperSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(authorAffiliationSchema),
  pages: z.string(),
  sampleDoi: z.string(),
  abstract: z.string(),
  track: z.string(),
});

export const conferenceProceedingsSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  acronym: z.string(),
  conferenceName: z.string(),
  location: z.string(),
  dates: z.string(),
  year: z.number().int(),
  subjectSlugs: subjectSlugsSchema,
  accessModel: accessModelSchema,
  sampleIsbn: z.string(),
  sampleDoi: z.string(),
  editors: z.array(authorAffiliationSchema),
  overview: z.string(),
  papers: z.array(proceedingsPaperSchema),
});

export const specialIssueSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  journalSlug: slug,
  journalTitle: z.string(),
  subjectSlugs: subjectSlugsSchema,
  status: specialIssueStatusSchema,
  submissionDeadline: isoDate,
  publishedDate: isoDate.optional(),
  guestEditors: z.array(authorAffiliationSchema),
  summary: z.string(),
  topics: z.array(z.string()),
  submissionInstructions: z.array(z.string()),
  articleSlugs: z.array(slug),
});

export const callForPapersSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  journalSlug: slug,
  journalTitle: z.string(),
  specialIssueSlug: slug.optional(),
  subjectSlugs: subjectSlugsSchema,
  deadline: isoDate,
  urgency: callUrgencySchema,
  summary: z.string(),
  topics: z.array(z.string()),
  submissionInstructions: z.array(z.string()),
});

export const researcherProfileSchema = z.object({
  slug,
  name: z.string(),
  roleTitle: z.string(),
  boardRole: z
    .enum(['Editor-in-Chief', 'Associate Editor', 'Advisory Board', 'Guest Editor'])
    .optional(),
  journalSlugs: z.array(slug),
  affiliation: z.string(),
  country: z.string(),
  orcidDemo: z.string(),
  subjectSlugs: subjectSlugsSchema,
  bio: z.string(),
  researchInterests: z.array(z.string()),
  metricsDemo: z.object({
    publicationsCount: z.number(),
    citationsCount: z.number(),
    isSimulated: z.literal(true),
  }),
});

export const newsItemSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  category: z.enum(['Editorial', 'Open Science', 'Community', 'Platform Update']),
  publishedDate: isoDate,
  author: z.string(),
  summary: z.string(),
  bodyParagraphs: z.array(z.string()),
  relatedLinks: z.array(z.object({ label: z.string(), to: z.string() })),
});

export const scholarlyCollectionSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  category: z.enum(['Thematic Collection', 'SDG Impact', 'Open Research', 'Methodology']),
  description: z.string(),
  curator: z.string(),
  curatorAffiliation: z.string(),
  subjectSlugs: subjectSlugsSchema,
  articleSlugs: z.array(slug),
  bookSlugs: z.array(slug),
  journalSlugs: z.array(slug),
  publishedYear: z.number().int(),
  openAccessCount: z.number().int(),
});

export const academicEventSchema = z.object({
  id: z.string(),
  slug,
  title: z.string(),
  eventType: z.enum(['Symposium', 'Webinar', 'Author Workshop', 'Editorial Forum']),
  dateLabel: z.string(),
  startsAt: z.iso.datetime().optional(),
  hasEnded: z.boolean(),
  location: z.string(),
  format: z.enum(['Virtual', 'Hybrid', 'In-Person (Demo)']),
  subjectSlugs: subjectSlugsSchema,
  summary: z.string(),
  speakers: z.array(z.string()),
  registrationOpen: z.boolean(),
});

export const policyDocumentSchema = z.object({
  key: z.enum(['privacy', 'terms', 'cookies', 'retraction', 'copyright', 'peer-review']),
  path: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  subtitle: z.string(),
  metaDescription: z.string(),
  lastReviewed: z.string(),
  sections: z.array(
    z.object({
      id: z.string(),
      heading: z.string(),
      paragraphs: z.array(z.string()),
      bullets: z.array(z.string()).optional(),
    }),
  ),
});

export const faqEntrySchema = z.object({
  id: z.string(),
  category: z.enum([
    'Authors',
    'Peer Review',
    'Open Access & APCs',
    'Librarians',
    'Orders & Account',
  ]),
  title: z.string(),
  content: z.string(),
});

/** Live counts of published records. */
export const catalogueStatsSchema = z.object({
  subjects: z.number().int().min(0),
  journals: z.number().int().min(0),
  articles: z.number().int().min(0),
  books: z.number().int().min(0),
  chapters: z.number().int().min(0),
  proceedings: z.number().int().min(0),
  specialIssues: z.number().int().min(0),
  people: z.number().int().min(0),
});

/** URL segment -> record schema for every list endpoint under /api/v1. */
export const CATALOGUE_RESOURCES = {
  subjects: subjectSchema,
  people: researcherProfileSchema,
  journals: journalSchema,
  articles: articleSchema,
  books: bookSchema,
  chapters: bookChapterSchema,
  series: bookSeriesSchema,
  proceedings: conferenceProceedingsSchema,
  'special-issues': specialIssueSchema,
  'calls-for-papers': callForPapersSchema,
  collections: scholarlyCollectionSchema,
  news: newsItemSchema,
  events: academicEventSchema,
  policies: policyDocumentSchema,
  faqs: faqEntrySchema,
} as const;

export type CatalogueResource = keyof typeof CATALOGUE_RESOURCES;
export type CatalogueRecord<R extends CatalogueResource> = z.infer<(typeof CATALOGUE_RESOURCES)[R]>;

export const CATALOGUE_RESOURCE_NAMES = Object.keys(CATALOGUE_RESOURCES) as CatalogueResource[];

export const MAX_PAGE_SIZE = 200;

export const catalogueListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(50),
});

export type AccessModel = z.infer<typeof accessModelSchema>;
export type ArticleType = z.infer<typeof articleTypeSchema>;
export type BookType = z.infer<typeof bookTypeSchema>;
export type SpecialIssueStatus = z.infer<typeof specialIssueStatusSchema>;
export type SubjectSlug = z.infer<typeof subjectSlugSchema>;
export type Subject = z.infer<typeof subjectSchema>;
export type AuthorAffiliation = z.infer<typeof authorAffiliationSchema>;
export type PublicationHistory = z.infer<typeof publicationHistorySchema>;
export type ArticleSection = z.infer<typeof articleSectionSchema>;
export type ArticleFigure = z.infer<typeof articleFigureSchema>;
export type ArticleTable = z.infer<typeof articleTableSchema>;
export type SupplementaryItem = z.infer<typeof supplementaryItemSchema>;
export type SimulatedArticleMetrics = z.infer<typeof articleMetricsSchema>;
export type Article = z.infer<typeof articleSchema>;
export type Journal = z.infer<typeof journalSchema>;
export type BookFormatOption = z.infer<typeof bookFormatSchema>;
export type BookChapter = z.infer<typeof bookChapterSchema>;
export type Book = z.infer<typeof bookSchema>;
export type BookSeries = z.infer<typeof bookSeriesSchema>;
export type ProceedingsPaper = z.infer<typeof proceedingsPaperSchema>;
export type ConferenceProceedings = z.infer<typeof conferenceProceedingsSchema>;
export type SpecialIssue = z.infer<typeof specialIssueSchema>;
export type CallForPapers = z.infer<typeof callForPapersSchema>;
export type ResearcherProfile = z.infer<typeof researcherProfileSchema>;
export type NewsItem = z.infer<typeof newsItemSchema>;
export type ScholarlyCollection = z.infer<typeof scholarlyCollectionSchema>;
export type AcademicEvent = z.infer<typeof academicEventSchema>;
export type PolicyDocument = z.infer<typeof policyDocumentSchema>;
export type FaqEntry = z.infer<typeof faqEntrySchema>;
export type CatalogueStats = z.infer<typeof catalogueStatsSchema>;
