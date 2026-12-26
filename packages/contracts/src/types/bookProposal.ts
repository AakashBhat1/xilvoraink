import type {
  BookProposalStatus,
  ProposalAuditMeta,
  ProposalDocument,
} from './proposalWorkflow';

export type BookProposalType =
  | 'Research Monograph'
  | 'Edited Volume'
  | 'Textbook'
  | 'Reference Book'
  | 'Professional Handbook'
  | 'Technical Book'
  | 'Multivolume Work'
  | 'Other';

export type BookPublicationFormat = 'Print' | 'E-book' | 'Print and E-book';

export type ContributorRole =
  | 'Lead Author'
  | 'Co-author'
  | 'Volume Editor'
  | 'Series Editor'
  | 'Corresponding Author'
  | 'Contributing Editor';

export type AcademicLevelOption =
  | 'Undergraduate'
  | 'Postgraduate'
  | 'Doctoral'
  | 'Research Scholars'
  | 'Academic Professionals'
  | 'Industry Professionals';

export interface ProposalContributor {
  id: string;
  fullName: string;
  academicDesignation: string;
  department: string;
  institution: string;
  country: string;
  officialEmail: string;
  orcid: string;
  biography: string;
  role: ContributorRole;
  isCorresponding: boolean;
}

export interface BookChapterPlan {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  chapterDescription: string;
  chapterAuthor: string;
  estimatedWordCount: number;
}

export interface BookProposalDeclarations {
  originalityConfirmed: boolean;
  plagiarismFreeConfirmed: boolean;
  copyrightOwnershipConfirmed: boolean;
  thirdPartyPermissionsConfirmed: boolean;
  authorshipApprovalConfirmed: boolean;
  conflictOfInterestDisclosed: boolean;
  submissionExclusivityStatus: 'Exclusive Submission' | 'Simultaneous Discussion (Disclosed)';
  aiDisclosureUsed: boolean;
  aiDisclosureDetails: string;
  ethicalComplianceConfirmed: boolean;
  privacyConsentConfirmed: boolean;
}

export interface BookProposalData {
  // Step 1 — Book Information
  bookTitle: string;
  subtitle: string;
  bookType: BookProposalType;
  otherBookTypeSpecify: string;
  primarySubject: string;
  secondarySubject: string;
  keywords: string;
  proposedLanguage: string;
  estimatedWordCount: number;
  estimatedChaptersCount: number;
  estimatedPagesCount: number;
  expectedCompletionDate: string;
  proposedPublicationFormat: BookPublicationFormat;
  seriesOrVolumeNote: string;

  // Step 2 — Contributors
  contributors: ProposalContributor[];

  // Step 3 — Book Description & Academic Value
  executiveSummary: string;
  detailedDescription: string;
  mainResearchProblem: string;
  purposeAndObjectives: string;
  academicContribution: string;
  noveltyAndOriginality: string;
  expectedLearningOutcomes: string;
  practicalApplications: string;
  relevanceToCurrentResearch: string;
  intendedAcademicAudience: string;

  // Step 4 — Table of Contents
  chapters: BookChapterPlan[];

  // Step 5 — Market & Audience Analysis
  primaryTargetAudience: string;
  secondaryTargetAudience: string;
  academicLevels: AcademicLevelOption[];
  relevantDisciplines: string;
  competingBooks: string;
  existingLiterature: string;
  differentiatingFeatures: string;
  estimatedAcademicDemand: string;
  recommendedCoursesOrPrograms: string;

  // Step 6 — Book Specifications
  estimatedManuscriptLength: string;
  numberOfFigures: number;
  numberOfTables: number;
  numberOfEquations: number;
  numberOfReferences: number;
  colorIllustrationRequirements: 'None / Black & White Only' | 'Color in E-book Only' | 'Full Color (Print & Digital)';
  supplementaryMaterial: string;
  hasCaseStudies: boolean;
  hasDatasets: boolean;
  hasSoftwareOrCode: boolean;
  indexRequirements: 'Subject Index Only' | 'Author & Subject Index' | 'No Index Planned';

  // Step 7 — Sample Material & Documents
  documents: ProposalDocument[];

  // Step 8 — Declarations
  declarations: BookProposalDeclarations;
}

export interface BookProposalRecord extends ProposalAuditMeta {
  category: 'book';
  status: BookProposalStatus;
  data: BookProposalData;
}
