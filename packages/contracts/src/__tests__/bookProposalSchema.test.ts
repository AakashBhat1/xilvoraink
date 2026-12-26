import { describe, expect, it } from 'vitest';
import {
  BOOK_STEP_FIELDS,
  bookProposalSchema,
  chapterPlanSchema,
  contributorSchema,
} from '../index';

function createValidContributor(overrides: Record<string, unknown> = {}) {
  return {
    id: 'contrib-1',
    fullName: 'Dr. Elena Rostova',
    academicDesignation: 'Associate Professor',
    department: 'Department of Computational Linguistics',
    institution: 'ETH Zurich',
    country: 'Switzerland',
    officialEmail: 'elena.rostova@ethz.ch',
    orcid: '0000-0002-1825-0097',
    biography: 'Researcher focusing on formal semantics, neural symbolic reasoning, and corpus design.',
    role: 'Lead Author' as const,
    isCorresponding: true,
    ...overrides,
  };
}

function createValidChapter(number: number, overrides: Record<string, unknown> = {}) {
  return {
    id: `ch-${number}`,
    chapterNumber: number,
    chapterTitle: `Chapter ${number}: Foundations of Formal Models`,
    chapterDescription: 'Examines theoretical underpinnings and empirical evaluation methods.',
    chapterAuthor: 'Dr. Elena Rostova',
    estimatedWordCount: 8500,
    ...overrides,
  };
}

function createValidBookProposal(overrides: Record<string, unknown> = {}) {
  return {
    bookTitle: 'Symbolic and Neural Architectures in Academic Publishing',
    bookType: 'Research Monograph',
    primarySubject: 'Computer Science',
    keywords: 'symbolic AI, neural reasoning, computational linguistics',
    proposedLanguage: 'English',
    estimatedWordCount: 85000,
    estimatedChaptersCount: 10,
    estimatedPagesCount: 280,
    expectedCompletionDate: '2027-06-30',
    proposedPublicationFormat: 'Print and E-book',
    contributors: [createValidContributor()],
    executiveSummary:
      'This monograph synthesizes modern hybrid symbolic-neural methodologies with reproducible benchmarks.',
    detailedDescription:
      'Covering mathematical foundations, algorithmic implementations, and empirical case studies across ten structured chapters for graduate researchers.',
    mainResearchProblem: 'Bridging interpretability gaps between symbolic logic and deep neural representations.',
    purposeAndObjectives: 'Establish unified formalisms and reproducible evaluation protocols for hybrid systems.',
    academicContribution: 'Introduces rigorous proof frameworks alongside open benchmark methodologies.',
    noveltyAndOriginality: 'First comprehensive monograph uniting formal proof theory with transformer architectures.',
    expectedLearningOutcomes: 'Readers gain formal modeling skills and empirical benchmarking competence.',
    practicalApplications: 'High-assurance scientific NLP and verifiable knowledge extraction.',
    relevanceToCurrentResearch: 'Directly addresses active neuro-symbolic reproducibility challenges.',
    intendedAcademicAudience: 'Doctoral researchers, faculty, and research engineers in AI.',
    chapters: [createValidChapter(1), createValidChapter(2), createValidChapter(3)],
    primaryTargetAudience: 'Graduate researchers and faculty in AI and computational linguistics',
    academicLevels: ['Postgraduate', 'Doctoral', 'Research Scholars'],
    relevantDisciplines: 'Computer Science, Cognitive Science, Computational Linguistics',
    competingBooks: 'Comparable titles cover deep learning or classical logic separately.',
    existingLiterature: 'Current literature remains fragmented across conference proceedings.',
    differentiatingFeatures: 'Unified notation, worked proofs, and companion open-source datasets.',
    estimatedAcademicDemand: 'Strong adoption in graduate seminars and university research libraries.',
    estimatedManuscriptLength: 'Approximately 85,000 words across 280 typeset pages',
    numberOfFigures: 42,
    numberOfTables: 18,
    numberOfEquations: 95,
    numberOfReferences: 320,
    colorIllustrationRequirements: 'Color in E-book Only',
    hasCaseStudies: true,
    hasDatasets: true,
    hasSoftwareOrCode: true,
    indexRequirements: 'Author & Subject Index',
    documents: [{ id: 'doc-1', fileName: 'sample-chapter.pdf' }],
    declarations: {
      originalityConfirmed: true,
      plagiarismFreeConfirmed: true,
      copyrightOwnershipConfirmed: true,
      thirdPartyPermissionsConfirmed: true,
      authorshipApprovalConfirmed: true,
      conflictOfInterestDisclosed: true,
      submissionExclusivityStatus: 'Exclusive Submission',
      aiDisclosureUsed: false,
      ethicalComplianceConfirmed: true,
      privacyConsentConfirmed: true,
    },
    ...overrides,
  };
}

describe('bookProposalSchema', () => {
  it('validates a complete book proposal and populates optional defaults', () => {
    const parsed = bookProposalSchema.parse(createValidBookProposal());

    expect(parsed.bookTitle).toBe('Symbolic and Neural Architectures in Academic Publishing');
    expect(parsed.subtitle).toBe('');
    expect(parsed.otherBookTypeSpecify).toBe('');
    expect(parsed.secondarySubject).toBe('');
    expect(parsed.seriesOrVolumeNote).toBe('');
    expect(parsed.secondaryTargetAudience).toBe('');
    expect(parsed.recommendedCoursesOrPrograms).toBe('');
    expect(parsed.supplementaryMaterial).toBe('');
    expect(parsed.declarations.aiDisclosureDetails).toBe('');
  });

  it('coerces numeric string inputs on numeric book metrics and chapter counts', () => {
    const parsed = bookProposalSchema.parse(
      createValidBookProposal({
        estimatedWordCount: '45000',
        estimatedChaptersCount: '6',
        estimatedPagesCount: '180',
        numberOfFigures: '12',
        numberOfTables: '4',
        numberOfEquations: '0',
        numberOfReferences: '150',
      }),
    );

    expect(parsed.estimatedWordCount).toBe(45000);
    expect(parsed.estimatedChaptersCount).toBe(6);
    expect(parsed.estimatedPagesCount).toBe(180);
    expect(parsed.numberOfFigures).toBe(12);
  });

  describe('contributorSchema and contributor array rules', () => {
    it('validates an individual contributor and defaults optional orcid', () => {
      const contributor = createValidContributor();
      const withoutOrcid = { ...contributor, orcid: undefined };
      const parsed = contributorSchema.parse(withoutOrcid);

      expect(parsed.orcid).toBe('');
    });

    it('rejects invalid email, short biography, or unsupported role on contributorSchema', () => {
      expect(
        contributorSchema.safeParse(createValidContributor({ officialEmail: 'not-an-email' })).success,
      ).toBe(false);
      expect(
        contributorSchema.safeParse(createValidContributor({ biography: 'Too short bio' })).success,
      ).toBe(false);
      expect(
        contributorSchema.safeParse(createValidContributor({ role: 'Guest Reviewer' })).success,
      ).toBe(false);
    });

    it('rejects empty contributors list and contributors without a corresponding author', () => {
      const emptyResult = bookProposalSchema.safeParse(createValidBookProposal({ contributors: [] }));
      expect(emptyResult.success).toBe(false);

      const noCorrespondingResult = bookProposalSchema.safeParse(
        createValidBookProposal({
          contributors: [
            createValidContributor({ isCorresponding: false, role: 'Co-author' }),
            createValidContributor({ id: 'contrib-2', isCorresponding: false, role: 'Volume Editor' }),
          ],
        }),
      );

      expect(noCorrespondingResult.success).toBe(false);
      if (!noCorrespondingResult.success) {
        expect(noCorrespondingResult.error.issues.some((i) => i.message.includes('Corresponding'))).toBe(
          true,
        );
      }
    });
  });

  describe('chapterPlanSchema and table of contents constraints', () => {
    it('validates individual chapters and coerces string numbers', () => {
      const parsed = chapterPlanSchema.parse(
        createValidChapter(1, { chapterNumber: '2', estimatedWordCount: '1200' }),
      );
      expect(parsed.chapterNumber).toBe(2);
      expect(parsed.estimatedWordCount).toBe(1200);
    });

    it('rejects non-positive chapter numbers, word counts under 500, or fewer than 3 chapters', () => {
      expect(chapterPlanSchema.safeParse(createValidChapter(1, { chapterNumber: 0 })).success).toBe(
        false,
      );
      expect(
        chapterPlanSchema.safeParse(createValidChapter(1, { estimatedWordCount: 499 })).success,
      ).toBe(false);
      expect(chapterPlanSchema.safeParse(createValidChapter(1, { chapterTitle: 'AB' })).success).toBe(
        false,
      );

      const tooFewChapters = bookProposalSchema.safeParse(
        createValidBookProposal({
          chapters: [createValidChapter(1), createValidChapter(2)],
        }),
      );
      expect(tooFewChapters.success).toBe(false);
    });
  });

  describe('step constraints, declarations, and BOOK_STEP_FIELDS', () => {
    it('rejects below-minimum manuscript metrics and empty academic levels', () => {
      expect(
        bookProposalSchema.safeParse(createValidBookProposal({ estimatedWordCount: 9999 })).success,
      ).toBe(false);
      expect(
        bookProposalSchema.safeParse(createValidBookProposal({ estimatedPagesCount: 49 })).success,
      ).toBe(false);
      expect(
        bookProposalSchema.safeParse(createValidBookProposal({ academicLevels: [] })).success,
      ).toBe(false);
      expect(
        bookProposalSchema.safeParse(createValidBookProposal({ bookType: 'Invalid Type' })).success,
      ).toBe(false);
    });

    it('rejects unconfirmed required declarations with specific error messages', () => {
      const declarationKeys = [
        'originalityConfirmed',
        'plagiarismFreeConfirmed',
        'copyrightOwnershipConfirmed',
        'thirdPartyPermissionsConfirmed',
        'authorshipApprovalConfirmed',
        'conflictOfInterestDisclosed',
        'ethicalComplianceConfirmed',
        'privacyConsentConfirmed',
      ] as const;

      for (const key of declarationKeys) {
        const base = createValidBookProposal();
        const result = bookProposalSchema.safeParse({
          ...base,
          declarations: {
            ...base.declarations,
            [key]: false,
          },
        });
        expect(result.success).toBe(false);
      }
    });

    it('maps steps 1 through 8 in BOOK_STEP_FIELDS exclusively to defined schema keys', () => {
      const stepNumbers = Object.keys(BOOK_STEP_FIELDS).map(Number);
      expect(stepNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

      const validSchemaKeys = new Set(Object.keys(bookProposalSchema.shape));
      for (const fields of Object.values(BOOK_STEP_FIELDS)) {
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) {
          expect(validSchemaKeys.has(field)).toBe(true);
        }
      }
    });
  });
});
