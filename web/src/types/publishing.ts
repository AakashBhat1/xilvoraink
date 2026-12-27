import type { ArticleType } from '@xilvoraink/contracts';

export type {
  AcademicEvent,
  AccessModel,
  Article,
  ArticleFigure,
  ArticleSection,
  ArticleTable,
  ArticleType,
  AuthorAffiliation,
  Book,
  BookChapter,
  BookFormatOption,
  BookSeries,
  BookType,
  CallForPapers,
  ConferenceProceedings,
  FaqEntry,
  Journal,
  NewsItem,
  PolicyDocument,
  ProceedingsPaper,
  PublicationHistory,
  ResearcherProfile,
  ScholarlyCollection,
  SimulatedArticleMetrics,
  SpecialIssue,
  SpecialIssueStatus,
  Subject,
  SubjectSlug,
  SupplementaryItem,
} from '@xilvoraink/contracts';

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
