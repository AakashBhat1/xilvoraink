import { z } from 'zod';

const mustBeTrue = (message: string) =>
  z.boolean().refine((v) => v === true, { message });

export const contributorSchema = z.object({
  id: z.string(),
  fullName: z.string().min(2, 'Contributor full name is required.'),
  academicDesignation: z.string().min(2, 'Enter academic designation or title.'),
  department: z.string().min(2, 'Department or unit is required.'),
  institution: z.string().min(2, 'Institution or organization is required.'),
  country: z.string().min(2, 'Country is required.'),
  officialEmail: z.string().email('Provide a valid institutional or official email.'),
  orcid: z.string().optional().default(''),
  biography: z.string().min(20, 'Provide a concise academic biography (at least 20 characters).'),
  role: z.enum([
    'Lead Author',
    'Co-author',
    'Volume Editor',
    'Series Editor',
    'Corresponding Author',
    'Contributing Editor',
  ]),
  isCorresponding: z.boolean(),
});

export const chapterPlanSchema = z.object({
  id: z.string(),
  chapterNumber: z.coerce.number().int().min(1),
  chapterTitle: z.string().min(3, 'Enter a chapter title.'),
  chapterDescription: z.string().min(10, 'Provide a short chapter synopsis.'),
  chapterAuthor: z.string().min(2, 'Specify chapter author(s) or TBD.'),
  estimatedWordCount: z.coerce.number().min(500, 'Estimated word count should be at least 500.'),
});

export const bookProposalSchema = z.object({
  // Step 1
  bookTitle: z.string().min(4, 'Enter the proposed book title.'),
  subtitle: z.string().optional().default(''),
  bookType: z.enum([
    'Research Monograph',
    'Edited Volume',
    'Textbook',
    'Reference Book',
    'Professional Handbook',
    'Technical Book',
    'Multivolume Work',
    'Other',
  ]),
  otherBookTypeSpecify: z.string().optional().default(''),
  primarySubject: z.string().min(2, 'Select a primary subject discipline.'),
  secondarySubject: z.string().optional().default(''),
  keywords: z.string().min(3, 'Enter at least one keyword.'),
  proposedLanguage: z.string().min(2, 'Specify publication language.'),
  estimatedWordCount: z.coerce.number().min(10000, 'Estimated manuscript length must be at least 10,000 words.'),
  estimatedChaptersCount: z.coerce.number().min(3, 'Include at least 3 planned chapters.'),
  estimatedPagesCount: z.coerce.number().min(50, 'Estimated pages must be at least 50.'),
  expectedCompletionDate: z.string().min(4, 'Select an expected manuscript completion date.'),
  proposedPublicationFormat: z.enum(['Print', 'E-book', 'Print and E-book']),
  seriesOrVolumeNote: z.string().optional().default(''),

  // Step 2
  contributors: z
    .array(contributorSchema)
    .min(1, 'Add at least one author or editor.')
    .refine(
      (list) => list.some((c) => c.isCorresponding),
      'Mark one contributor as the Corresponding Author/Editor.',
    ),

  // Step 3
  executiveSummary: z.string().min(40, 'Executive summary should be at least 40 characters.'),
  detailedDescription: z.string().min(60, 'Provide a detailed description of the manuscript.'),
  mainResearchProblem: z.string().min(20, 'Describe the core research problem addressed.'),
  purposeAndObjectives: z.string().min(20, 'Outline primary objectives and scholarly goals.'),
  academicContribution: z.string().min(20, 'Explain the academic contribution.'),
  noveltyAndOriginality: z.string().min(20, 'Clarify novelty compared to existing works.'),
  expectedLearningOutcomes: z.string().min(15, 'State expected reader or student outcomes.'),
  practicalApplications: z.string().min(10, 'Note applied or translational relevance.'),
  relevanceToCurrentResearch: z.string().min(15, 'Describe alignment with current scholarship.'),
  intendedAcademicAudience: z.string().min(10, 'Specify intended scholarly readership.'),

  // Step 4
  chapters: z.array(chapterPlanSchema).min(3, 'Outline at least 3 chapters in the Table of Contents.'),

  // Step 5
  primaryTargetAudience: z.string().min(5, 'Specify primary target audience.'),
  secondaryTargetAudience: z.string().optional().default(''),
  academicLevels: z.array(z.string()).min(1, 'Select at least one academic level.'),
  relevantDisciplines: z.string().min(3, 'List relevant academic disciplines.'),
  competingBooks: z.string().min(10, 'Summarize competing titles or comparable literature.'),
  existingLiterature: z.string().min(10, 'Summarize how existing literature is situated.'),
  differentiatingFeatures: z.string().min(15, 'Explain key differentiating features.'),
  estimatedAcademicDemand: z.string().min(5, 'Describe expected course or institutional demand.'),
  recommendedCoursesOrPrograms: z.string().optional().default(''),

  // Step 6
  estimatedManuscriptLength: z.string().min(2, 'Provide manuscript length notes.'),
  numberOfFigures: z.coerce.number().min(0),
  numberOfTables: z.coerce.number().min(0),
  numberOfEquations: z.coerce.number().min(0),
  numberOfReferences: z.coerce.number().min(0),
  colorIllustrationRequirements: z.enum([
    'None / Black & White Only',
    'Color in E-book Only',
    'Full Color (Print & Digital)',
  ]),
  supplementaryMaterial: z.string().optional().default(''),
  hasCaseStudies: z.boolean(),
  hasDatasets: z.boolean(),
  hasSoftwareOrCode: z.boolean(),
  indexRequirements: z.enum([
    'Subject Index Only',
    'Author & Subject Index',
    'No Index Planned',
  ]),

  // Step 7 (documents managed via ProposalDocument[])
  documents: z.array(z.any()),

  // Step 8
  declarations: z.object({
    originalityConfirmed: mustBeTrue('Confirm manuscript originality.'),
    plagiarismFreeConfirmed: mustBeTrue('Confirm plagiarism-free submission.'),
    copyrightOwnershipConfirmed: mustBeTrue('Confirm rights to submit proposal.'),
    thirdPartyPermissionsConfirmed: mustBeTrue('Acknowledge third-party permission responsibilities.'),
    authorshipApprovalConfirmed: mustBeTrue('Confirm co-author/co-editor consent.'),
    conflictOfInterestDisclosed: mustBeTrue('Confirm competing interests disclosure.'),
    submissionExclusivityStatus: z.enum([
      'Exclusive Submission',
      'Simultaneous Discussion (Disclosed)',
    ]),
    aiDisclosureUsed: z.boolean(),
    aiDisclosureDetails: z.string().optional().default(''),
    ethicalComplianceConfirmed: mustBeTrue('Confirm research and publication ethics compliance.'),
    privacyConsentConfirmed: mustBeTrue('Accept local data processing notice.'),
  }),
});

export const BOOK_STEP_FIELDS: Record<number, string[]> = {
  1: [
    'bookTitle',
    'bookType',
    'primarySubject',
    'keywords',
    'proposedLanguage',
    'estimatedWordCount',
    'estimatedChaptersCount',
    'estimatedPagesCount',
    'expectedCompletionDate',
    'proposedPublicationFormat',
  ],
  2: ['contributors'],
  3: [
    'executiveSummary',
    'detailedDescription',
    'mainResearchProblem',
    'purposeAndObjectives',
    'academicContribution',
    'noveltyAndOriginality',
    'expectedLearningOutcomes',
    'practicalApplications',
    'relevanceToCurrentResearch',
    'intendedAcademicAudience',
  ],
  4: ['chapters'],
  5: [
    'primaryTargetAudience',
    'academicLevels',
    'relevantDisciplines',
    'competingBooks',
    'existingLiterature',
    'differentiatingFeatures',
    'estimatedAcademicDemand',
  ],
  6: [
    'estimatedManuscriptLength',
    'numberOfFigures',
    'numberOfTables',
    'numberOfEquations',
    'numberOfReferences',
    'colorIllustrationRequirements',
    'indexRequirements',
  ],
  7: ['documents'],
  8: ['declarations'],
};
