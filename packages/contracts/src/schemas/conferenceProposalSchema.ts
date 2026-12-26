import { z } from 'zod';

const mustBeTrue = (message: string) =>
  z.boolean().refine((v) => v === true, { message });

export const technicalTrackSchema = z.object({
  id: z.string(),
  trackTitle: z.string().min(3, 'Enter technical track title.'),
  description: z.string().min(10, 'Provide brief track focus description.'),
  researchAreas: z.string().min(3, 'Specify track subtopics.'),
  trackChair: z.string().min(2, 'Enter Track Chair name or TBD.'),
});

export const conferenceCommitteeMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Committee member name is required.'),
  institution: z.string().min(2, 'Institution is required.'),
  country: z.string().min(2, 'Country is required.'),
  designation: z.string().min(2, 'Enter academic designation.'),
  officialEmail: z.string().email('Enter a valid institutional email.'),
  role: z.enum([
    'General Chair',
    'Program Chair',
    'Publication Chair',
    'Track Chair',
    'Technical Committee Member',
    'International Advisory Member',
    'Conference Secretary',
  ]),
  biography: z.string().min(15, 'Provide a concise biography.'),
});

export const conferenceProposalSchema = z.object({
  // Step 1
  fullConferenceName: z.string().min(5, 'Enter full official conference name.'),
  conferenceAcronym: z.string().min(2, 'Enter conference acronym (e.g., ICSA 2026).'),
  editionNumber: z.string().min(1, 'Specify edition (e.g., 1st Edition or 5th Annual).'),
  conferenceCategoryType: z.enum([
    'International Conference',
    'National Conference',
    'Academic Symposium',
    'Technical Workshop',
    'Research Colloquium',
    'Recurring Conference Series',
    'Institutionally Organized Event',
  ]),
  conferenceTheme: z.string().min(5, 'Enter primary conference theme.'),
  mainSubject: z.string().min(2, 'Select primary subject discipline.'),
  secondarySubjects: z.string().optional().default(''),
  conferenceWebsite: z.string().optional().default(''),
  conferenceStartDate: z.string().min(4, 'Select conference start date.'),
  conferenceEndDate: z.string().min(4, 'Select conference end date.'),
  submissionDeadline: z.string().min(4, 'Select paper submission deadline.'),
  notificationDate: z.string().min(4, 'Select author notification date.'),
  cameraReadyDate: z.string().min(4, 'Select camera-ready deadline.'),
  conferenceLocation: z.string().min(2, 'Enter venue city or platform.'),
  country: z.string().min(2, 'Specify host country or Global Virtual.'),
  conferenceMode: z.enum(['Physical', 'Virtual', 'Hybrid']),
  conferenceFrequency: z.enum([
    'First Edition',
    'Annual',
    'Biannual',
    'Recurring',
    'One-Time Event',
  ]),

  // Step 2
  organizingInstitution: z.string().min(2, 'Organizing institution is required.'),
  department: z.string().min(2, 'Sponsoring department or faculty is required.'),
  conferenceChair: z.string().min(2, 'Conference Chair name is required.'),
  generalChair: z.string().min(2, 'General Chair name is required.'),
  programChair: z.string().min(2, 'Program Chair name is required.'),
  publicationChair: z.string().min(2, 'Publication Chair name is required.'),
  conferenceSecretary: z.string().optional().default(''),
  officialEmail: z.string().email('Provide a valid organizer official email.'),
  institutionalWebsite: z.string().optional().default(''),
  contactNumber: z.string().min(6, 'Provide an official contact telephone.'),
  organizerCountry: z.string().min(2, 'Organizer country is required.'),

  // Step 3
  conferenceOverview: z.string().min(30, 'Provide conference academic overview (30+ characters).'),
  objectives: z.string().min(20, 'Outline scientific objectives.'),
  scope: z.string().min(20, 'Define call-for-papers scope.'),
  researchThemes: z.string().min(10, 'List major topics and themes.'),
  technicalTracks: z
    .array(technicalTrackSchema)
    .min(1, 'Define at least one conference technical track.'),
  expectedParticipants: z.coerce.number().min(10, 'Estimate expected participants.'),
  targetAudience: z.string().min(5, 'Specify target research audience.'),
  academicSignificance: z.string().min(15, 'Explain scholarly value and timeliness.'),
  expectedInternationalParticipation: z.string().min(5, 'Describe international geographic representation.'),

  // Step 4 (Optional for first-edition events)
  previousEditions: z.string().optional().default(''),
  previousLocations: z.string().optional().default(''),
  previousPublicationPartners: z.string().optional().default(''),
  previousProceedingsTitles: z.string().optional().default(''),
  previousIdentifiersNote: z.string().optional().default(''),
  previousAttendance: z.string().optional().default(''),
  previousAcceptedPapers: z.string().optional().default(''),
  previousPublicationLinks: z.string().optional().default(''),

  // Step 5
  expectedSubmissions: z.coerce.number().min(5, 'Estimate expected paper submissions.'),
  expectedAcceptedPapers: z.coerce.number().min(1, 'Estimate expected accepted papers.'),
  expectedAcceptanceRateInput: z.string().optional().default(''),
  expectedAttendees: z.coerce.number().min(5, 'Estimate attendees.'),
  peerReviewMethod: z.enum([
    'Double-Blind Peer Review',
    'Single-Blind Peer Review',
    'Program Committee Evaluation',
  ]),
  minimumReviewersPerPaper: z.coerce.number().min(2, 'Specify at least 2 independent reviewers per paper.'),
  reviewerSelectionProcess: z.string().min(15, 'Describe reviewer assignment and qualification.'),
  plagiarismScreeningMethod: z.string().min(10, 'Describe plagiarism screening methodology.'),
  conflictOfInterestManagement: z.string().min(10, 'Explain how committee COIs are isolated.'),
  programCommitteeSize: z.coerce.number().min(5, 'Specify Program Committee size (5+).'),
  cameraReadyProcess: z.string().min(10, 'Explain camera-ready verification steps.'),
  reviewPlatformDetails: z.string().optional().default(''),
  reviewPolicyNotes: z.string().optional().default(''),

  // Step 6
  proposedProceedingsTitle: z.string().min(5, 'Enter proposed proceedings volume title.'),
  proceedingsType: z.enum([
    'Conference Proceedings',
    'Edited Proceedings Volume',
    'Selected Extended Papers',
    'Special Issue Proposal',
    'Conference Book Series',
    'Other',
  ]),
  otherProceedingsTypeSpecify: z.string().optional().default(''),
  proposedPublicationFormat: z.enum(['Digital', 'Print', 'Digital and Print']),
  estimatedPapersCount: z.coerce.number().min(5, 'Estimate published paper count.'),
  estimatedTotalPages: z.coerce.number().min(40, 'Estimate total pages.'),
  numberOfVolumes: z.coerce.number().min(1),
  expectedPublicationDate: z.string().min(4, 'Select target publication window.'),
  proposedEditorialStructure: z.string().min(10, 'Describe front-matter and volume editing structure.'),
  publicationLanguage: z.string().min(2, 'Specify proceedings language.'),
  subjectClassification: z.string().min(3, 'Enter classification keywords.'),

  // Step 7
  peerReviewGuidelines: z.string().min(15, 'Summarize written peer-review guidelines.'),
  publicationEthicsStatement: z.string().min(15, 'Provide publication ethics statement.'),
  plagiarismScreeningProcess: z.string().min(10, 'Explain plagiarism action thresholds.'),
  researchIntegrityGuidelines: z.string().min(10, 'Outline research integrity compliance.'),
  copyrightCollectionProcess: z.string().min(10, 'Describe author copyright form workflow.'),
  authorConsentProcess: z.string().min(10, 'Confirm presenter registration and author consent policy.'),
  permissionsManagement: z.string().min(5, 'Note third-party image/table permissions process.'),
  aiUseDisclosurePolicy: z.string().min(5, 'State AI-use disclosure rules for authors & reviewers.'),
  conflictOfInterestDeclaration: z.string().min(5, 'Confirm organizer & committee COI rules.'),
  retractionAndCorrectionProcedures: z.string().min(5, 'Note erratum/retraction escalation workflow.'),

  // Step 8
  committeeMembers: z
    .array(conferenceCommitteeMemberSchema)
    .min(2, 'Add at least 2 key committee members.'),

  // Step 9
  documents: z.array(z.any()),

  // Step 10
  declarations: z.object({
    publisherIndependentAssessmentAccepted: mustBeTrue(
      'Acknowledge publisher right to conduct independent technical & editorial assessment.',
    ),
    accuracyConfirmed: mustBeTrue('Confirm conference information accuracy.'),
    plagiarismAndEthicsCommitted: mustBeTrue('Confirm ethics and plagiarism screening commitment.'),
    noIndexingGuaranteeAcknowledged: mustBeTrue(
      'Acknowledge that publication partnership and indexing eligibility are not guaranteed.',
    ),
    privacyConsentConfirmed: mustBeTrue('Accept privacy & data protection terms.'),
  }),
});

export const CONFERENCE_STEP_FIELDS: Record<number, string[]> = {
  1: [
    'fullConferenceName',
    'conferenceAcronym',
    'editionNumber',
    'conferenceCategoryType',
    'conferenceTheme',
    'mainSubject',
    'conferenceStartDate',
    'conferenceEndDate',
    'submissionDeadline',
    'notificationDate',
    'cameraReadyDate',
    'conferenceLocation',
    'country',
    'conferenceMode',
    'conferenceFrequency',
  ],
  2: [
    'organizingInstitution',
    'department',
    'conferenceChair',
    'generalChair',
    'programChair',
    'publicationChair',
    'officialEmail',
    'contactNumber',
    'organizerCountry',
  ],
  3: [
    'conferenceOverview',
    'objectives',
    'scope',
    'researchThemes',
    'technicalTracks',
    'expectedParticipants',
    'targetAudience',
    'academicSignificance',
    'expectedInternationalParticipation',
  ],
  4: ['previousEditions'],
  5: [
    'expectedSubmissions',
    'expectedAcceptedPapers',
    'expectedAttendees',
    'peerReviewMethod',
    'minimumReviewersPerPaper',
    'reviewerSelectionProcess',
    'plagiarismScreeningMethod',
    'conflictOfInterestManagement',
    'programCommitteeSize',
    'cameraReadyProcess',
  ],
  6: [
    'proposedProceedingsTitle',
    'proceedingsType',
    'proposedPublicationFormat',
    'estimatedPapersCount',
    'estimatedTotalPages',
    'numberOfVolumes',
    'expectedPublicationDate',
    'proposedEditorialStructure',
    'publicationLanguage',
    'subjectClassification',
  ],
  7: [
    'peerReviewGuidelines',
    'publicationEthicsStatement',
    'plagiarismScreeningProcess',
    'researchIntegrityGuidelines',
    'copyrightCollectionProcess',
    'authorConsentProcess',
    'permissionsManagement',
    'aiUseDisclosurePolicy',
    'conflictOfInterestDeclaration',
    'retractionAndCorrectionProcedures',
  ],
  8: ['committeeMembers'],
  9: ['documents'],
  10: ['declarations'],
};
