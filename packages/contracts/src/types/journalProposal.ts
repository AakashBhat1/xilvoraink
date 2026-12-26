import type {
  JournalProposalStatus,
  ProposalAuditMeta,
  ProposalDocument,
} from './proposalWorkflow';

export type JournalFrequencyOption =
  | 'Monthly'
  | 'Bi-monthly'
  | 'Quarterly'
  | 'Three Issues per Year'
  | 'Biannual'
  | 'Annual'
  | 'Continuous Publication';

export type JournalPublicationModelOption =
  | 'Fully Open Access'
  | 'Subscription'
  | 'Hybrid'
  | 'To Be Determined';

export type AcceptedManuscriptType =
  | 'Original Research Articles'
  | 'Review Articles'
  | 'Systematic Reviews'
  | 'Short Communications'
  | 'Case Studies'
  | 'Technical Notes'
  | 'Editorials'
  | 'Perspectives'
  | 'Letters'
  | 'Conference Special Issues';

export type PeerReviewModelChoice =
  | 'Single-Anonymized'
  | 'Double-Anonymized'
  | 'Open Peer Review'
  | 'Transparent Peer Review'
  | 'Other';

export type EditorialBoardRole =
  | 'Proposed Editor-in-Chief'
  | 'Associate Editor'
  | 'Section Editor'
  | 'Editorial Board Member'
  | 'Advisory Board Member';

export interface ProposedEditorialBoardMember {
  id: string;
  fullName: string;
  academicDesignation: string;
  institution: string;
  country: string;
  officialEmail: string;
  orcid: string;
  researchAreas: string;
  academicBiography: string;
  proposedEditorialRole: EditorialBoardRole;
  relevantPublishingExperience: string;
}

export interface JournalProposalDeclarations {
  informationAccuracyConfirmed: boolean;
  editorialBoardConsentConfirmed: boolean;
  competingInterestsDisclosed: boolean;
  publicationEthicsCommitment: boolean;
  copyrightLicensingAcknowledged: boolean;
  nonGuaranteeIndexingAcknowledged: boolean;
  privacyConsentConfirmed: boolean;
}

export interface JournalProposalData {
  // Step 1 — Journal Information
  proposedJournalTitle: string;
  alternativeJournalTitle: string;
  proposedAbbreviation: string;
  journalDescription: string;
  primarySubject: string;
  secondarySubjects: string;
  keywords: string;
  publishingLanguage: string;
  publicationFrequency: JournalFrequencyOption;
  publicationModel: JournalPublicationModelOption;
  proposedLaunchDate: string;

  // Step 2 — Journal Scope & Objectives
  aimsAndScope: string;
  researchAreas: string;
  scientificDisciplines: string;
  mainResearchThemes: string;
  intendedAudience: string;
  geographicalReach: string;
  researchCommunityServed: string;
  acceptedManuscriptTypes: AcceptedManuscriptType[];
  uniqueContribution: string;
  noveltyComparedWithExisting: string;

  // Step 3 — Editorial Leadership
  boardMembers: ProposedEditorialBoardMember[];

  // Step 4 — Editorial & Peer Review Model
  proposedPeerReviewModel: PeerReviewModelChoice;
  otherPeerReviewSpecify: string;
  reviewerSelectionProcess: string;
  editorialDecisionProcess: string;
  conflictOfInterestManagement: string;
  researchEthicsFramework: string;
  plagiarismScreeningPolicy: string;
  retractionAndCorrectionPolicy: string;
  appealsAndComplaintsPolicy: string;
  dataAvailabilityPolicy: string;
  researchIntegrityPolicy: string;
  policyGovernanceAcknowledged: boolean;

  // Step 5 — Publishing & Operational Plan
  expectedSubmissionsPerYear: number;
  expectedPublishedArticlesPerYear: number;
  expectedIssuesPerYear: number;
  estimatedEditorialWorkload: string;
  proposedPublicationTimeline: string;
  productionRequirements: string;
  editorialManagementResources: string;
  technicalRequirements: string;
  websiteRequirements: string;

  // Step 6 — Academic Positioning & Competitive Analysis
  relatedExistingJournals: string;
  competingPublications: string;
  differentiation: string;
  researchGapAddressed: string;
  expectedAcademicImpact: string;
  intendedInternationalReach: string;
  targetResearchCommunities: string;
  supportingAcademicInstitutions: string;
  potentialSocietyPartnerships: string;
  aspirationalIndexingGoals: string; // Explicitly non-guaranteed aspirations only

  // Step 7 — Financial & Open Access Model (Optional / Configurable)
  proposedOpenAccessModel: string;
  proposedApcStructure: string;
  fundingSources: string;
  institutionalSupport: string;
  societySponsorship: string;
  waiverAndDiscountPolicy: string;
  estimatedOperationalResources: string;

  // Step 8 — Required Documents
  documents: ProposalDocument[];

  // Step 9 — Declarations
  declarations: JournalProposalDeclarations;
}

export interface JournalProposalRecord extends ProposalAuditMeta {
  category: 'journal';
  status: JournalProposalStatus;
  data: JournalProposalData;
}
