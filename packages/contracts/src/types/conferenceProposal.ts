import type {
  ConferenceProposalStatus,
  ProposalAuditMeta,
  ProposalDocument,
} from './proposalWorkflow';

export type ConferenceCategoryType =
  | 'International Conference'
  | 'National Conference'
  | 'Academic Symposium'
  | 'Technical Workshop'
  | 'Research Colloquium'
  | 'Recurring Conference Series'
  | 'Institutionally Organized Event';

export type ConferenceModeOption = 'Physical' | 'Virtual' | 'Hybrid';

export type ConferenceFrequencyOption =
  | 'First Edition'
  | 'Annual'
  | 'Biannual'
  | 'Recurring'
  | 'One-Time Event';

export type ProceedingsTypeOption =
  | 'Conference Proceedings'
  | 'Edited Proceedings Volume'
  | 'Selected Extended Papers'
  | 'Special Issue Proposal'
  | 'Conference Book Series'
  | 'Other';

export type ProceedingsFormatOption = 'Digital' | 'Print' | 'Digital and Print';

export type ConferenceCommitteeRole =
  | 'General Chair'
  | 'Program Chair'
  | 'Publication Chair'
  | 'Track Chair'
  | 'Technical Committee Member'
  | 'International Advisory Member'
  | 'Conference Secretary';

export interface TechnicalTrackItem {
  id: string;
  trackTitle: string;
  description: string;
  researchAreas: string;
  trackChair: string;
}

export interface ConferenceCommitteeMember {
  id: string;
  name: string;
  institution: string;
  country: string;
  designation: string;
  officialEmail: string;
  role: ConferenceCommitteeRole;
  biography: string;
}

export interface ConferenceProposalDeclarations {
  publisherIndependentAssessmentAccepted: boolean;
  accuracyConfirmed: boolean;
  plagiarismAndEthicsCommitted: boolean;
  noIndexingGuaranteeAcknowledged: boolean;
  privacyConsentConfirmed: boolean;
}

export interface ConferenceProposalData {
  // Step 1 — Conference Details
  fullConferenceName: string;
  conferenceAcronym: string;
  editionNumber: string;
  conferenceCategoryType: ConferenceCategoryType;
  conferenceTheme: string;
  mainSubject: string;
  secondarySubjects: string;
  conferenceWebsite: string;
  conferenceStartDate: string;
  conferenceEndDate: string;
  submissionDeadline: string;
  notificationDate: string;
  cameraReadyDate: string;
  conferenceLocation: string;
  country: string;
  conferenceMode: ConferenceModeOption;
  conferenceFrequency: ConferenceFrequencyOption;

  // Step 2 — Organizer Information
  organizingInstitution: string;
  department: string;
  conferenceChair: string;
  generalChair: string;
  programChair: string;
  publicationChair: string;
  conferenceSecretary: string;
  officialEmail: string;
  institutionalWebsite: string;
  contactNumber: string;
  organizerCountry: string;

  // Step 3 — Conference Academic Profile & Technical Tracks
  conferenceOverview: string;
  objectives: string;
  scope: string;
  researchThemes: string;
  technicalTracks: TechnicalTrackItem[];
  expectedParticipants: number;
  targetAudience: string;
  academicSignificance: string;
  expectedInternationalParticipation: string;

  // Step 4 — Previous Conference History (Optional for First Edition)
  previousEditions: string;
  previousLocations: string;
  previousPublicationPartners: string;
  previousProceedingsTitles: string;
  previousIdentifiersNote: string;
  previousAttendance: string;
  previousAcceptedPapers: string;
  previousPublicationLinks: string;

  // Step 5 — Paper Submission & Review Process
  expectedSubmissions: number;
  expectedAcceptedPapers: number;
  expectedAcceptanceRateInput: string; // Optional user-supplied estimate; never fabricated
  expectedAttendees: number;
  peerReviewMethod: 'Double-Blind Peer Review' | 'Single-Blind Peer Review' | 'Program Committee Evaluation';
  minimumReviewersPerPaper: number;
  reviewerSelectionProcess: string;
  plagiarismScreeningMethod: string;
  conflictOfInterestManagement: string;
  programCommitteeSize: number;
  cameraReadyProcess: string;
  reviewPlatformDetails: string;
  reviewPolicyNotes: string;

  // Step 6 — Proposed Proceedings Publication
  proposedProceedingsTitle: string;
  proceedingsType: ProceedingsTypeOption;
  otherProceedingsTypeSpecify: string;
  proposedPublicationFormat: ProceedingsFormatOption;
  estimatedPapersCount: number;
  estimatedTotalPages: number;
  numberOfVolumes: number;
  expectedPublicationDate: string;
  proposedEditorialStructure: string;
  publicationLanguage: string;
  subjectClassification: string;

  // Step 7 — Publication Quality & Ethics
  peerReviewGuidelines: string;
  publicationEthicsStatement: string;
  plagiarismScreeningProcess: string;
  researchIntegrityGuidelines: string;
  copyrightCollectionProcess: string;
  authorConsentProcess: string;
  permissionsManagement: string;
  aiUseDisclosurePolicy: string;
  conflictOfInterestDeclaration: string;
  retractionAndCorrectionProcedures: string;

  // Step 8 — Conference Committee
  committeeMembers: ConferenceCommitteeMember[];

  // Step 9 — Supporting Documents
  documents: ProposalDocument[];

  // Step 10 — Declarations
  declarations: ConferenceProposalDeclarations;
}

export interface ConferenceProposalRecord extends ProposalAuditMeta {
  category: 'conference';
  status: ConferenceProposalStatus;
  data: ConferenceProposalData;
}
