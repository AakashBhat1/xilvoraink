export type ProposalCategory = 'book' | 'journal' | 'conference';

export type BookProposalStatus =
  | 'Draft'
  | 'Submitted'
  | 'Initial Screening'
  | 'Under Editorial Assessment'
  | 'Additional Information Required'
  | 'Under External Review'
  | 'Editorial Decision Pending'
  | 'Revisions Requested'
  | 'Provisionally Accepted'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Contracting'
  | 'Production';

export type JournalProposalStatus =
  | 'Draft'
  | 'Submitted'
  | 'Initial Screening'
  | 'Under Editorial Assessment'
  | 'Additional Information Required'
  | 'Under External Review'
  | 'Editorial Decision Pending'
  | 'Revisions Requested'
  | 'Provisionally Accepted'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Contracting'
  | 'Production';

export type ConferenceProposalStatus =
  | 'Draft'
  | 'Submitted'
  | 'Initial Screening'
  | 'Under Editorial Assessment'
  | 'Additional Information Required'
  | 'Editorial Decision Pending'
  | 'Revisions Requested'
  | 'Provisionally Accepted'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Contracting'
  | 'Production';

export type ProposalStatus =
  | BookProposalStatus
  | JournalProposalStatus
  | ConferenceProposalStatus;

export const WORKFLOW_STATUS_BY_CATEGORY: Record<ProposalCategory, ProposalStatus[]> = {
  book: [
    'Draft',
    'Submitted',
    'Initial Screening',
    'Under Editorial Assessment',
    'Additional Information Required',
    'Under External Review',
    'Editorial Decision Pending',
    'Revisions Requested',
    'Provisionally Accepted',
    'Accepted',
    'Contracting',
    'Production',
    'Rejected',
    'Withdrawn',
  ],
  journal: [
    'Draft',
    'Submitted',
    'Initial Screening',
    'Under Editorial Assessment',
    'Additional Information Required',
    'Under External Review',
    'Editorial Decision Pending',
    'Revisions Requested',
    'Provisionally Accepted',
    'Accepted',
    'Contracting',
    'Production',
    'Rejected',
    'Withdrawn',
  ],
  conference: [
    'Draft',
    'Submitted',
    'Initial Screening',
    'Under Editorial Assessment',
    'Additional Information Required',
    'Editorial Decision Pending',
    'Revisions Requested',
    'Provisionally Accepted',
    'Accepted',
    'Contracting',
    'Production',
    'Rejected',
    'Withdrawn',
  ],
};

export interface ProposalDocumentSlotConfig {
  key: string;
  label: string;
  description: string;
  required: boolean;
  acceptedExtensions: string[];
  maxSizeMb: number;
}

export interface ProposalDocument {
  id: string;
  slotKey: string;
  slotLabel: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  uploadedAt: string;
  uploadProgress: number;
  isSimulatedUpload: true;
  previewExcerpt?: string;
}

export interface ProposalStatusHistoryEntry {
  id: string;
  status: ProposalStatus;
  stageLabel: string;
  actor: string;
  timestamp: string;
  note: string;
  isSimulated: true;
}

export interface EditorialComment {
  id: string;
  authorName: string;
  authorRole: string;
  visibility: 'proposer' | 'internal';
  timestamp: string;
  text: string;
}

export interface EditorialDecision {
  id: string;
  decision:
    | 'Proceed to External Review'
    | 'Request Additional Information'
    | 'Request Revisions'
    | 'Provisionally Accept'
    | 'Accept Proposal'
    | 'Decline Proposal';
  decidedBy: string;
  timestamp: string;
  rationale: string;
  conditions?: string;
}

export interface ProposalReviewCriteriaScore {
  criterionKey: string;
  criterionLabel: string;
  score: number; // 1 to 5
  notes: string;
}

export interface ProposalReview {
  id: string;
  proposalId: string;
  reviewerName: string;
  reviewerRole: string;
  updatedAt: string;
  criteriaScores: ProposalReviewCriteriaScore[];
  overallRecommendation: string;
  summaryComment: string;
}

export interface ProposalNotification {
  id: string;
  proposalId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface ProposalUserSummary {
  name: string;
  email: string;
  affiliation: string;
  role: 'Proposer' | 'Demo Admin';
}

export interface ProposalAuditMeta {
  referenceId: string;
  category: ProposalCategory;
  title: string;
  proposerName: string;
  proposerEmail: string;
  submittedAt: string;
  lastUpdatedAt: string;
  status: ProposalStatus;
  editorialDepartment: string;
  currentStage: string;
  pendingRequirements: string[];
  assignedReviewers: string[];
  statusHistory: ProposalStatusHistoryEntry[];
  comments: EditorialComment[];
  decisions: EditorialDecision[];
  reviews: ProposalReview[];
  isSimulated: true;
}
