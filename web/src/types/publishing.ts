export type AccessModel = 'Open Access' | 'Hybrid OA' | 'Subscription';

export type ArticleType =
  | 'Original Research'
  | 'Review Article'
  | 'Systematic Review'
  | 'Short Communication'
  | 'Case Study'
  | 'Editorial'
  | 'Perspective';

export type BookType =
  | 'Monograph'
  | 'Edited Volume'
  | 'Textbook'
  | 'Reference Work'
  | 'Handbook';

export type SpecialIssueStatus = 'Active' | 'Upcoming' | 'Closed';

export type SubjectSlug =
  | 'computer-science'
  | 'medicine'
  | 'engineering'
  | 'business'
  | 'humanities'
  | 'life-sciences'
  | 'law-policy'
  | 'earth-climate'
  | 'artificial-intelligence'
  | 'data-science'
  | 'robotics'
  | 'information-technology'
  | 'electronics'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'materials-science'
  | 'environmental-science'
  | 'medical-and-health-sciences'
  | 'social-sciences'
  | 'business-and-management';

export interface Subject {
  slug: SubjectSlug;
  name: string;
  shortDescription: string;
  overview: string;
  keyThemes: string[];
  iconName: string; // Lucide icon identifier
  demoCounts: {
    journals: number;
    articles: number;
    books: number;
  };
}

export interface AuthorAffiliation {
  authorSlug: string;
  name: string;
  affiliation: string; // Marked "(Demonstration Affiliation)"
  orcidDemo?: string; // e.g. "0000-0000-0000-0001 (Demo)"
  isCorresponding?: boolean;
}

export interface PublicationHistory {
  received: string;
  revised: string;
  accepted: string;
  published: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  subsections?: { id: string; heading: string; paragraphs: string[] }[];
}

export interface ArticleFigure {
  id: string;
  number: string;
  caption: string;
  altText: string;
  diagramType: 'architecture' | 'chart' | 'network' | 'matrix';
}

export interface ArticleTable {
  id: string;
  number: string;
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface SupplementaryItem {
  id: string;
  title: string;
  format: string;
  sizeLabel: string;
  description: string;
}

export interface SimulatedArticleMetrics {
  views: number;
  downloads: number;
  citations: number;
  altmetricScore: number;
  isSimulated: true;
  label: 'Simulated Editorial Metric (Demo)';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  articleType: ArticleType;
  journalSlug: string;
  journalTitle: string;
  volume: number;
  issue: number;
  pages: string;
  year: number;
  publishedDate: string;
  subjectSlugs: SubjectSlug[];
  accessModel: AccessModel;
  license: string;
  sampleDoi: string; // e.g. "10.0000/demo.xilvora.2026.101"
  authors: AuthorAffiliation[];
  abstract: string;
  keywords: string[];
  history: PublicationHistory;
  sections: ArticleSection[];
  figures: ArticleFigure[];
  tables: ArticleTable[];
  supplementary: SupplementaryItem[];
  references: string[];
  metrics: SimulatedArticleMetrics;
  specialIssueSlug?: string;
}

export interface Journal {
  id: string;
  slug: string;
  title: string;
  abbreviation: string;
  sampleIssnPrint: string; // e.g. "0000-0001 (Demo)"
  sampleIssnOnline: string; // e.g. "0000-0002 (Demo)"
  subjectSlugs: SubjectSlug[];
  publicationType: 'Research Journal' | 'Review Journal' | 'Letters & Rapid Communications';
  accessModel: AccessModel;
  frequency: 'Monthly' | 'Bimonthly' | 'Quarterly' | 'Continuous';
  foundedYear: number;
  description: string;
  aimsAndScope: string[];
  submissionGuidelinesSummary: string[];
  ethicsCharterSummary: string[];
  editorInChiefSlug: string;
  editorialBoardSlugs: string[];
  sampleApcTier: string; // e.g. "Sample Tier Placeholder (Demo Only — No Live Fee)"
  metrics: {
    impactFactorStatus: 'Not Assigned (Demo Dataset)';
    citeScoreStatus: 'Not Assigned (Demo Dataset)';
    acceptanceRateLabel: string; // e.g. "Simulated Demo Rate"
    firstDecisionDays: number;
    annualDownloadsLabel: string; // e.g. "Simulated Usage (Demo)"
    isSimulated: true;
  };
  featured?: boolean;
  coverTone: 'navy' | 'blue' | 'slate' | 'teal';
}

export interface BookFormatOption {
  format: 'Hardcover' | 'Paperback' | 'eBook (PDF/ePub)';
  samplePriceUsd: number; // Strictly demonstration cart calculation value
  samplePriceLabel: string; // e.g. "Sample Price (Demo Only)"
  sampleIsbn: string;
  availability: string;
}

export interface BookChapter {
  id: string;
  slug: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  title: string;
  authors: AuthorAffiliation[];
  pages: string;
  year: number;
  subjectSlugs: SubjectSlug[];
  accessModel: AccessModel;
  sampleDoi: string;
  abstract: string;
  keywords: string[];
  previewExcerpt: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  bookType: BookType;
  seriesSlug?: string;
  seriesName?: string;
  edition: string;
  year: number;
  publishedDate: string;
  pagesCount: number;
  language: string;
  subjectSlugs: SubjectSlug[];
  accessModel: AccessModel;
  sampleIsbn: string;
  sampleDoi: string;
  authors: AuthorAffiliation[];
  synopsis: string;
  keyFeatures: string[];
  formats: BookFormatOption[];
  chapters: BookChapter[];
  supplementary: SupplementaryItem[];
  sampleReviews: { reviewer: string; affiliation: string; quote: string }[];
  metrics: {
    downloads: number;
    citations: number;
    isSimulated: true;
  };
  featured?: boolean;
  bestseller?: boolean;
  coverTone: 'navy' | 'blue' | 'slate' | 'teal';
}

export interface BookSeries {
  slug: string;
  name: string;
  issnDemo: string;
  editors: string[];
  subjectSlugs: SubjectSlug[];
  description: string;
}

export interface ProceedingsPaper {
  id: string;
  title: string;
  authors: AuthorAffiliation[];
  pages: string;
  sampleDoi: string;
  abstract: string;
  track: string;
}

export interface ConferenceProceedings {
  id: string;
  slug: string;
  title: string;
  acronym: string;
  conferenceName: string;
  location: string;
  dates: string;
  year: number;
  subjectSlugs: SubjectSlug[];
  accessModel: AccessModel;
  sampleIsbn: string;
  sampleDoi: string;
  editors: AuthorAffiliation[];
  overview: string;
  papers: ProceedingsPaper[];
}

export interface SpecialIssue {
  id: string;
  slug: string;
  title: string;
  journalSlug: string;
  journalTitle: string;
  subjectSlugs: SubjectSlug[];
  status: SpecialIssueStatus;
  submissionDeadline: string;
  publishedDate?: string;
  guestEditors: AuthorAffiliation[];
  summary: string;
  topics: string[];
  submissionInstructions: string[];
  articleSlugs: string[];
}

export interface CallForPapers {
  id: string;
  slug: string;
  title: string;
  journalSlug: string;
  journalTitle: string;
  specialIssueSlug?: string;
  subjectSlugs: SubjectSlug[];
  deadline: string;
  urgency: 'Closing Soon' | 'Open' | 'Upcoming';
  summary: string;
  topics: string[];
  submissionInstructions: string[];
}

export interface ResearcherProfile {
  slug: string;
  name: string;
  roleTitle: string;
  boardRole?: 'Editor-in-Chief' | 'Associate Editor' | 'Advisory Board' | 'Guest Editor';
  journalSlugs: string[];
  affiliation: string; // Explicitly "(Demonstration Affiliation)"
  country: string;
  orcidDemo: string;
  subjectSlugs: SubjectSlug[];
  bio: string;
  researchInterests: string[];
  metricsDemo: {
    publicationsCount: number;
    citationsCount: number;
    isSimulated: true;
  };
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  category: 'Editorial' | 'Open Science' | 'Community' | 'Platform Update';
  publishedDate: string;
  author: string;
  summary: string;
  bodyParagraphs: string[];
  relatedLinks: { label: string; to: string }[];
}

export type SupportPageKey =
  | 'careers'
  | 'press'
  | 'help'
  | 'permissions'
  | 'privacy-policy'
  | 'terms-of-use'
  | 'accessibility'
  | 'cookie-policy';

export interface SupportPageData {
  key: SupportPageKey;
  path: `/${SupportPageKey}`;
  eyebrow: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  sections: { id: string; heading: string; paragraphs: string[]; bullets?: string[] }[];
  faqs?: { id: string; title: string; content: string }[];
  cta?: { label: string; to: string };
}

export interface ScholarlyCollection {
  id: string;
  slug: string;
  title: string;
  category: 'Thematic Collection' | 'SDG Impact' | 'Open Research' | 'Methodology';
  description: string;
  curator: string;
  curatorAffiliation: string;
  subjectSlugs: SubjectSlug[];
  articleSlugs: string[];
  bookSlugs: string[];
  journalSlugs: string[];
  publishedYear: number;
  openAccessCount: number;
}

export interface AcademicEvent {
  id: string;
  slug: string;
  title: string;
  eventType: 'Symposium' | 'Webinar' | 'Author Workshop' | 'Editorial Forum';
  dateLabel: string;
  location: string;
  format: 'Virtual' | 'Hybrid' | 'In-Person (Demo)';
  subjectSlugs: SubjectSlug[];
  summary: string;
  speakers: string[];
  registrationOpen: boolean;
}

export interface DemoSubmissionRecord {
  id: string;
  manuscriptTitle: string;
  journalSlug: string;
  journalTitle: string;
  articleType: ArticleType;
  submittedDate: string;
  lastUpdated: string;
  status:
    | 'Initial Technical Check (Demo)'
    | 'Under Peer Review (Demo)'
    | 'Minor Revision Requested (Demo)'
    | 'Accepted — In Production (Demo)';
  reviewProgressPercent: number;
  editorialDecisionNote: string;
  abstract: string;
  keywords: string[];
  authorsSummary: string;
}

export interface AuthorSubmissionDraft {
  step: number;
  journalSlug: string;
  title: string;
  articleType: ArticleType;
  abstract: string;
  keywords: string;
  authors: {
    name: string;
    email: string;
    affiliation: string;
    orcid: string;
    isCorresponding: boolean;
  }[];
  suggestedReviewers: string;
  ethicsConfirmed: boolean;
  competingInterestsDeclared: boolean;
  licenseChoice: 'CC BY 4.0' | 'CC BY-NC-ND 4.0' | 'Standard Publishing Agreement';
  coverLetter: string;
  fileName: string;
  updatedAt: string;
}
