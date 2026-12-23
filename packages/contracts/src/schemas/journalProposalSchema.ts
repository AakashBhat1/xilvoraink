import { z } from 'zod';

const mustBeTrue = (message: string) =>
  z.boolean().refine((v) => v === true, { message });

export const editorialBoardMemberSchema = z.object({
  id: z.string(),
  fullName: z.string().min(2, 'Member full name is required.'),
  academicDesignation: z.string().min(2, 'Enter academic designation.'),
  institution: z.string().min(2, 'Institution is required.'),
  country: z.string().min(2, 'Country is required.'),
  officialEmail: z.string().email('Provide a valid institutional email.'),
  orcid: z.string().optional().default(''),
  researchAreas: z.string().min(3, 'Enter research expertise areas.'),
  academicBiography: z.string().min(20, 'Provide brief editorial biography.'),
  proposedEditorialRole: z.enum([
    'Proposed Editor-in-Chief',
    'Associate Editor',
    'Section Editor',
    'Editorial Board Member',
    'Advisory Board Member',
  ]),
  relevantPublishingExperience: z.string().min(5, 'Summarize prior editorial or review experience.'),
});

export const journalProposalSchema = z.object({
  // Step 1
  proposedJournalTitle: z.string().min(5, 'Enter the proposed journal title.'),
  alternativeJournalTitle: z.string().optional().default(''),
  proposedAbbreviation: z.string().min(2, 'Enter proposed ISO abbreviation.'),
  journalDescription: z.string().min(30, 'Provide a concise journal overview (30+ characters).'),
  primarySubject: z.string().min(2, 'Select a primary subject discipline.'),
  secondarySubjects: z.string().optional().default(''),
  keywords: z.string().min(3, 'Enter core keywords.'),
  publishingLanguage: z.string().min(2, 'Specify publishing language.'),
  publicationFrequency: z.enum([
    'Monthly',
    'Bi-monthly',
    'Quarterly',
    'Three Issues per Year',
    'Biannual',
    'Annual',
    'Continuous Publication',
  ]),
  publicationModel: z.enum([
    'Fully Open Access',
    'Subscription',
    'Hybrid',
    'To Be Determined',
  ]),
  proposedLaunchDate: z.string().min(4, 'Select target launch date.'),

  // Step 2
  aimsAndScope: z.string().min(50, 'Provide detailed Aims & Scope (50+ characters).'),
  researchAreas: z.string().min(10, 'List specific research areas.'),
  scientificDisciplines: z.string().min(5, 'Specify primary scientific disciplines.'),
  mainResearchThemes: z.string().min(10, 'Outline recurring thematic pillars.'),
  intendedAudience: z.string().min(10, 'Describe intended academic and practitioner readership.'),
  geographicalReach: z.string().min(3, 'Specify intended geographical reach.'),
  researchCommunityServed: z.string().min(10, 'Identify the scholarly community served.'),
  acceptedManuscriptTypes: z
    .array(z.string())
    .min(1, 'Select at least one accepted manuscript type.'),
  uniqueContribution: z.string().min(20, 'Explain what unique contribution this journal offers.'),
  noveltyComparedWithExisting: z.string().min(20, 'Distinguish this title from existing venues.'),

  // Step 3
  boardMembers: z
    .array(editorialBoardMemberSchema)
    .min(2, 'Include at least 2 editorial leadership members (e.g., EIC + Associate Editor).')
    .refine(
      (members) => members.some((m) => m.proposedEditorialRole === 'Proposed Editor-in-Chief'),
      'Designate at least one member as Proposed Editor-in-Chief.',
    ),

  // Step 4
  proposedPeerReviewModel: z.enum([
    'Single-Anonymized',
    'Double-Anonymized',
    'Open Peer Review',
    'Transparent Peer Review',
    'Other',
  ]),
  otherPeerReviewSpecify: z.string().optional().default(''),
  reviewerSelectionProcess: z.string().min(15, 'Outline reviewer selection criteria.'),
  editorialDecisionProcess: z.string().min(15, 'Describe decision workflow and escalation.'),
  conflictOfInterestManagement: z.string().min(10, 'Detail COI handling procedures.'),
  researchEthicsFramework: z.string().min(10, 'Specify research ethics framework (e.g., COPE).'),
  plagiarismScreeningPolicy: z.string().min(10, 'Describe similarity screening expectations.'),
  retractionAndCorrectionPolicy: z.string().min(10, 'Outline post-publication correction principles.'),
  appealsAndComplaintsPolicy: z.string().min(10, 'Summarize author appeal procedures.'),
  dataAvailabilityPolicy: z.string().min(10, 'Specify data and code sharing policy.'),
  researchIntegrityPolicy: z.string().min(10, 'Outline image/statistical integrity expectations.'),
  policyGovernanceAcknowledged: mustBeTrue(
    'Acknowledge distinction between proposed policies and formally approved publisher policy.',
  ),

  // Step 5
  expectedSubmissionsPerYear: z.coerce.number().min(10, 'Estimate realistic annual submissions (10+).'),
  expectedPublishedArticlesPerYear: z.coerce.number().min(4, 'Estimate annual published articles (4+).'),
  expectedIssuesPerYear: z.coerce.number().min(1, 'Specify at least 1 issue or continuous compilation per year.'),
  estimatedEditorialWorkload: z.string().min(5, 'Summarize anticipated monthly editorial workload.'),
  proposedPublicationTimeline: z.string().min(10, 'Provide target launch and Year-1 milestone schedule.'),
  productionRequirements: z.string().optional().default(''),
  editorialManagementResources: z.string().optional().default(''),
  technicalRequirements: z.string().optional().default(''),
  websiteRequirements: z.string().optional().default(''),

  // Step 6
  relatedExistingJournals: z.string().min(10, 'List related established journals.'),
  competingPublications: z.string().min(10, 'Identify direct competing publications.'),
  differentiation: z.string().min(15, 'Explain scope and quality differentiation.'),
  researchGapAddressed: z.string().min(15, 'Explain the scholarly gap addressed.'),
  expectedAcademicImpact: z.string().min(10, 'Describe expected academic relevance.'),
  intendedInternationalReach: z.string().min(5, 'Outline global authorship goals.'),
  targetResearchCommunities: z.string().min(5, 'Specify target communities and working groups.'),
  supportingAcademicInstitutions: z.string().optional().default(''),
  potentialSocietyPartnerships: z.string().optional().default(''),
  aspirationalIndexingGoals: z.string().optional().default(''),

  // Step 7 (Optional / Configurable financial inputs)
  proposedOpenAccessModel: z.string().optional().default(''),
  proposedApcStructure: z.string().optional().default(''),
  fundingSources: z.string().optional().default(''),
  institutionalSupport: z.string().optional().default(''),
  societySponsorship: z.string().optional().default(''),
  waiverAndDiscountPolicy: z.string().optional().default(''),
  estimatedOperationalResources: z.string().optional().default(''),

  // Step 8
  documents: z.array(z.any()),

  // Step 9
  declarations: z.object({
    informationAccuracyConfirmed: mustBeTrue('Confirm accuracy of submitted journal information.'),
    editorialBoardConsentConfirmed: mustBeTrue('Confirm listed editorial members consented to be proposed.'),
    competingInterestsDisclosed: mustBeTrue('Confirm competing interests disclosure.'),
    publicationEthicsCommitment: mustBeTrue('Confirm commitment to international publication ethics.'),
    copyrightLicensingAcknowledged: mustBeTrue('Acknowledge licensing policies are governed by formal agreement.'),
    nonGuaranteeIndexingAcknowledged: mustBeTrue('Acknowledge indexing outcomes and acceptance are not guaranteed.'),
    privacyConsentConfirmed: mustBeTrue('Accept privacy notice for personal editorial data.'),
  }),
});

export const JOURNAL_STEP_FIELDS: Record<number, string[]> = {
  1: [
    'proposedJournalTitle',
    'proposedAbbreviation',
    'journalDescription',
    'primarySubject',
    'keywords',
    'publishingLanguage',
    'publicationFrequency',
    'publicationModel',
    'proposedLaunchDate',
  ],
  2: [
    'aimsAndScope',
    'researchAreas',
    'scientificDisciplines',
    'mainResearchThemes',
    'intendedAudience',
    'geographicalReach',
    'researchCommunityServed',
    'acceptedManuscriptTypes',
    'uniqueContribution',
    'noveltyComparedWithExisting',
  ],
  3: ['boardMembers'],
  4: [
    'proposedPeerReviewModel',
    'reviewerSelectionProcess',
    'editorialDecisionProcess',
    'conflictOfInterestManagement',
    'researchEthicsFramework',
    'plagiarismScreeningPolicy',
    'retractionAndCorrectionPolicy',
    'appealsAndComplaintsPolicy',
    'dataAvailabilityPolicy',
    'researchIntegrityPolicy',
    'policyGovernanceAcknowledged',
  ],
  5: [
    'expectedSubmissionsPerYear',
    'expectedPublishedArticlesPerYear',
    'expectedIssuesPerYear',
    'estimatedEditorialWorkload',
    'proposedPublicationTimeline',
  ],
  6: [
    'relatedExistingJournals',
    'competingPublications',
    'differentiation',
    'researchGapAddressed',
    'expectedAcademicImpact',
    'intendedInternationalReach',
    'targetResearchCommunities',
  ],
  7: [
    'proposedOpenAccessModel',
    'proposedApcStructure',
    'fundingSources',
  ],
  8: ['documents'],
  9: ['declarations'],
};
