import { describe, expect, it } from 'vitest';
import {
  editorialBoardMemberSchema,
  JOURNAL_STEP_FIELDS,
  journalProposalSchema,
} from '../index';

function createValidBoardMember(overrides: Record<string, unknown> = {}) {
  return {
    id: 'eb-1',
    fullName: 'Prof. Mateo Alvarez',
    academicDesignation: 'Full Professor',
    institution: 'University of Barcelona',
    country: 'Spain',
    officialEmail: 'm.alvarez@ub.edu',
    orcid: '0000-0001-5109-3700',
    researchAreas: 'Sustainable Catalysis, Green Engineering',
    academicBiography: 'Served on three international editorial boards in chemical engineering.',
    proposedEditorialRole: 'Proposed Editor-in-Chief' as const,
    relevantPublishingExperience: 'Associate Editor for 6 years at Journal of Clean Processes.',
    ...overrides,
  };
}

function createValidJournalProposal(overrides: Record<string, unknown> = {}) {
  return {
    proposedJournalTitle: 'Journal of Verifiable Sustainable Engineering',
    proposedAbbreviation: 'J. Verif. Sustain. Eng.',
    journalDescription:
      'An international peer-reviewed venue advancing reproducible engineering methods for low-carbon industrial systems.',
    primarySubject: 'Chemical & Environmental Engineering',
    keywords: 'sustainable engineering, life-cycle assessment, green catalysis',
    publishingLanguage: 'English',
    publicationFrequency: 'Quarterly',
    publicationModel: 'Fully Open Access',
    proposedLaunchDate: '2027-01',
    aimsAndScope:
      'Publishes rigorous theoretical, experimental, and computational studies in verifiable sustainable process engineering and circular materials.',
    researchAreas: 'Catalysis, process intensification, carbon capture, circular manufacturing',
    scientificDisciplines: 'Chemical Engineering, Materials Science, Environmental Systems',
    mainResearchThemes: 'Decarbonized synthesis, open process benchmarking, industrial scalability',
    intendedAudience: 'Academic researchers, industrial R&D engineers, and policy analysts',
    geographicalReach: 'Global',
    researchCommunityServed: 'International process systems and green chemistry research communities',
    acceptedManuscriptTypes: ['Original Research Articles', 'Review Articles', 'Technical Notes'],
    uniqueContribution: 'Mandates reproducible process simulation artifacts alongside empirical datasets.',
    noveltyComparedWithExisting: 'Uniquely integrates open benchmark verification into peer review.',
    boardMembers: [
      createValidBoardMember(),
      createValidBoardMember({
        id: 'eb-2',
        fullName: 'Dr. Priya Nair',
        officialEmail: 'priya.nair@iitm.ac.in',
        institution: 'IIT Madras',
        country: 'India',
        proposedEditorialRole: 'Associate Editor',
      }),
    ],
    proposedPeerReviewModel: 'Double-Anonymized',
    reviewerSelectionProcess: 'Minimum two independent domain specialists vetted by publication record.',
    editorialDecisionProcess: 'Associate Editor recommendation reviewed and ratified by Editor-in-Chief.',
    conflictOfInterestManagement: 'Automated institutional domain checks and mandatory recusal disclosures.',
    researchEthicsFramework: 'Full alignment with COPE Core Practices and ICMJE authorship standards.',
    plagiarismScreeningPolicy: 'Mandatory similarity screening prior to external peer-review assignment.',
    retractionAndCorrectionPolicy: 'Follows COPE retraction guidelines with transparent errata notices.',
    appealsAndComplaintsPolicy: 'Independent review by an uninvolved Senior Board Member within 30 days.',
    dataAvailabilityPolicy: 'Authors must provide standardized data availability statements and repository DOIs.',
    researchIntegrityPolicy: 'Statistical reporting checklists and raw figure verification prior to acceptance.',
    policyGovernanceAcknowledged: true,
    expectedSubmissionsPerYear: 120,
    expectedPublishedArticlesPerYear: 40,
    expectedIssuesPerYear: 4,
    estimatedEditorialWorkload: '10-12 manuscripts triaged per month across handling editors',
    proposedPublicationTimeline: 'Call for papers Q3 2026; inaugural issue published Q1 2027.',
    relatedExistingJournals: 'Journal of Cleaner Production; Sustainable Energy & Fuels',
    competingPublications: 'Established broad sustainability titles without mandatory artifact review',
    differentiation: 'Strict computational and experimental reproducibility verification protocols.',
    researchGapAddressed: 'Lack of verified open-benchmark engineering venues in sustainable catalysis.',
    expectedAcademicImpact: 'High citation utility for benchmarked industrial decarbonization models.',
    intendedInternationalReach: 'Editorial leadership and authorship spanning Europe, Asia, and Americas.',
    targetResearchCommunities: 'AIChE Sustainable Engineering Forum and European Federation of Chemical Engineering',
    documents: [{ id: 'jdoc-1', fileName: 'editorial-charter.pdf' }],
    declarations: {
      informationAccuracyConfirmed: true,
      editorialBoardConsentConfirmed: true,
      competingInterestsDisclosed: true,
      publicationEthicsCommitment: true,
      copyrightLicensingAcknowledged: true,
      nonGuaranteeIndexingAcknowledged: true,
      privacyConsentConfirmed: true,
    },
    ...overrides,
  };
}

describe('journalProposalSchema', () => {
  it('validates a complete journal proposal and populates optional defaults', () => {
    const parsed = journalProposalSchema.parse(createValidJournalProposal());

    expect(parsed.proposedJournalTitle).toBe('Journal of Verifiable Sustainable Engineering');
    expect(parsed.alternativeJournalTitle).toBe('');
    expect(parsed.otherPeerReviewSpecify).toBe('');
    expect(parsed.proposedOpenAccessModel).toBe('');
    expect(parsed.proposedApcStructure).toBe('');
    expect(parsed.waiverAndDiscountPolicy).toBe('');
    expect(parsed.aspirationalIndexingGoals).toBe('');
  });

  it('coerces string numbers for annual operational metrics', () => {
    const parsed = journalProposalSchema.parse(
      createValidJournalProposal({
        expectedSubmissionsPerYear: '80',
        expectedPublishedArticlesPerYear: '24',
        expectedIssuesPerYear: '6',
      }),
    );

    expect(parsed.expectedSubmissionsPerYear).toBe(80);
    expect(parsed.expectedPublishedArticlesPerYear).toBe(24);
    expect(parsed.expectedIssuesPerYear).toBe(6);
  });

  describe('editorialBoardMemberSchema and board leadership rules', () => {
    it('validates individual board members and defaults optional orcid', () => {
      const member = createValidBoardMember({ orcid: undefined });
      const parsed = editorialBoardMemberSchema.parse(member);
      expect(parsed.orcid).toBe('');
    });

    it('rejects invalid email, short biography, or invalid editorial role', () => {
      expect(
        editorialBoardMemberSchema.safeParse(createValidBoardMember({ officialEmail: 'bad-email' }))
          .success,
      ).toBe(false);
      expect(
        editorialBoardMemberSchema.safeParse(createValidBoardMember({ academicBiography: 'Short bio' }))
          .success,
      ).toBe(false);
      expect(
        editorialBoardMemberSchema.safeParse(
          createValidBoardMember({ proposedEditorialRole: 'Managing Copyeditor' }),
        ).success,
      ).toBe(false);
    });

    it('rejects fewer than 2 board members or boards missing a Proposed Editor-in-Chief', () => {
      const singleMember = journalProposalSchema.safeParse(
        createValidJournalProposal({
          boardMembers: [createValidBoardMember()],
        }),
      );
      expect(singleMember.success).toBe(false);

      const noEditorInChief = journalProposalSchema.safeParse(
        createValidJournalProposal({
          boardMembers: [
            createValidBoardMember({ id: 'eb-1', proposedEditorialRole: 'Associate Editor' }),
            createValidBoardMember({ id: 'eb-2', proposedEditorialRole: 'Advisory Board Member' }),
          ],
        }),
      );
      expect(noEditorInChief.success).toBe(false);
      if (!noEditorInChief.success) {
        expect(
          noEditorInChief.error.issues.some((i) => i.message.includes('Proposed Editor-in-Chief')),
        ).toBe(true);
      }
    });
  });

  describe('enums, governance acknowledgements, declarations, and JOURNAL_STEP_FIELDS', () => {
    it('accepts all valid publication frequencies, models, and peer-review models and rejects invalid ones', () => {
      const frequencies = [
        'Monthly',
        'Bi-monthly',
        'Quarterly',
        'Three Issues per Year',
        'Biannual',
        'Annual',
        'Continuous Publication',
      ] as const;

      for (const publicationFrequency of frequencies) {
        expect(
          journalProposalSchema.safeParse(createValidJournalProposal({ publicationFrequency })).success,
        ).toBe(true);
      }

      const models = ['Fully Open Access', 'Subscription', 'Hybrid', 'To Be Determined'] as const;
      for (const publicationModel of models) {
        expect(
          journalProposalSchema.safeParse(createValidJournalProposal({ publicationModel })).success,
        ).toBe(true);
      }

      expect(
        journalProposalSchema.safeParse(createValidJournalProposal({ publicationFrequency: 'Weekly' }))
          .success,
      ).toBe(false);
      expect(
        journalProposalSchema.safeParse(createValidJournalProposal({ publicationModel: 'Freemium' }))
          .success,
      ).toBe(false);
      expect(
        journalProposalSchema.safeParse(
          createValidJournalProposal({ proposedPeerReviewModel: 'Crowd Review' }),
        ).success,
      ).toBe(false);
    });

    it('rejects below-threshold submission counts, empty manuscript types, and false acknowledgements', () => {
      expect(
        journalProposalSchema.safeParse(
          createValidJournalProposal({ acceptedManuscriptTypes: [] }),
        ).success,
      ).toBe(false);
      expect(
        journalProposalSchema.safeParse(
          createValidJournalProposal({ expectedSubmissionsPerYear: 9 }),
        ).success,
      ).toBe(false);
      expect(
        journalProposalSchema.safeParse(
          createValidJournalProposal({ expectedPublishedArticlesPerYear: 3 }),
        ).success,
      ).toBe(false);
      expect(
        journalProposalSchema.safeParse(
          createValidJournalProposal({ policyGovernanceAcknowledged: false }),
        ).success,
      ).toBe(false);

      const declarationKeys = [
        'informationAccuracyConfirmed',
        'editorialBoardConsentConfirmed',
        'competingInterestsDisclosed',
        'publicationEthicsCommitment',
        'copyrightLicensingAcknowledged',
        'nonGuaranteeIndexingAcknowledged',
        'privacyConsentConfirmed',
      ] as const;

      for (const key of declarationKeys) {
        const base = createValidJournalProposal();
        expect(
          journalProposalSchema.safeParse({
            ...base,
            declarations: {
              ...base.declarations,
              [key]: false,
            },
          }).success,
        ).toBe(false);
      }
    });

    it('maps steps 1 through 9 in JOURNAL_STEP_FIELDS exclusively to defined schema keys', () => {
      const stepNumbers = Object.keys(JOURNAL_STEP_FIELDS).map(Number);
      expect(stepNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

      const validSchemaKeys = new Set(Object.keys(journalProposalSchema.shape));
      for (const fields of Object.values(JOURNAL_STEP_FIELDS)) {
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) {
          expect(validSchemaKeys.has(field)).toBe(true);
        }
      }
    });
  });
});
