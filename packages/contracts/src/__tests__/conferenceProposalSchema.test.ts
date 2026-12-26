import { describe, expect, it } from 'vitest';
import {
  CONFERENCE_STEP_FIELDS,
  conferenceCommitteeMemberSchema,
  conferenceProposalSchema,
  technicalTrackSchema,
} from '../index';

function createValidTrack(overrides: Record<string, unknown> = {}) {
  return {
    id: 'track-1',
    trackTitle: 'Formal Verification & Distributed Systems',
    description: 'Covers model checking, consensus safety, and runtime verification.',
    researchAreas: 'TLA+, Byzantine fault tolerance, theorem proving',
    trackChair: 'Prof. Kenji Takahashi',
    ...overrides,
  };
}

function createValidCommitteeMember(overrides: Record<string, unknown> = {}) {
  return {
    id: 'cm-1',
    name: 'Prof. Kenji Takahashi',
    institution: 'Kyoto University',
    country: 'Japan',
    designation: 'Professor of Informatics',
    officialEmail: 'k.takahashi@kyoto-u.ac.jp',
    role: 'General Chair' as const,
    biography: 'Chair of multiple international symposia on dependable distributed computing.',
    ...overrides,
  };
}

function createValidConferenceProposal(overrides: Record<string, unknown> = {}) {
  return {
    fullConferenceName: 'International Conference on Dependable Distributed Intelligence',
    conferenceAcronym: 'ICDDI 2027',
    editionNumber: '1st Edition',
    conferenceCategoryType: 'International Conference',
    conferenceTheme: 'Verifiable Autonomy at Scale',
    mainSubject: 'Distributed Computing',
    conferenceStartDate: '2027-09-14',
    conferenceEndDate: '2027-09-17',
    submissionDeadline: '2027-04-01',
    notificationDate: '2027-06-15',
    cameraReadyDate: '2027-07-15',
    conferenceLocation: 'Kyoto International Conference Center',
    country: 'Japan',
    conferenceMode: 'Hybrid',
    conferenceFrequency: 'First Edition',
    organizingInstitution: 'Kyoto University',
    department: 'Graduate School of Informatics',
    conferenceChair: 'Prof. Kenji Takahashi',
    generalChair: 'Prof. Kenji Takahashi',
    programChair: 'Dr. Claire Moreau',
    publicationChair: 'Dr. Henrik Lindqvist',
    officialEmail: 'secretariat@icddi2027.jp',
    contactNumber: '+81-75-753-0000',
    organizerCountry: 'Japan',
    conferenceOverview:
      'Brings together researchers in distributed algorithms, formal verification, and trustworthy autonomous systems.',
    objectives: 'Foster rigorous cross-disciplinary collaboration and archival proceedings.',
    scope: 'Original theoretical and systems papers on dependable distributed intelligence.',
    researchThemes: 'Consensus protocols, formal safety proofs, resilient edge systems',
    technicalTracks: [createValidTrack()],
    expectedParticipants: 180,
    targetAudience: 'Academic researchers, doctoral students, and systems architects',
    academicSignificance: 'Addresses urgent safety verification challenges in distributed AI.',
    expectedInternationalParticipation: 'Submissions anticipated from 25+ countries across 4 continents.',
    expectedSubmissions: 140,
    expectedAcceptedPapers: 45,
    expectedAttendees: 180,
    peerReviewMethod: 'Double-Blind Peer Review',
    minimumReviewersPerPaper: 3,
    reviewerSelectionProcess: 'Program Committee members matched by topic expertise and COI bidding.',
    plagiarismScreeningMethod: 'Crosscheck similarity screening on all submitted manuscripts.',
    conflictOfInterestManagement: 'HotCRP institutional domain blocking and explicit advisor/coauthor COI flags.',
    programCommitteeSize: 38,
    cameraReadyProcess: 'Publication Chair checks formatting, reviewer-requested revisions, and copyright forms.',
    proposedProceedingsTitle: 'Proceedings of the 1st International Conference on Dependable Distributed Intelligence',
    proceedingsType: 'Conference Proceedings',
    proposedPublicationFormat: 'Digital and Print',
    estimatedPapersCount: 45,
    estimatedTotalPages: 480,
    numberOfVolumes: 1,
    expectedPublicationDate: '2027-09',
    proposedEditorialStructure: 'Volume edited by Program and Publication Chairs with prefatory review statistics.',
    publicationLanguage: 'English',
    subjectClassification: 'Distributed Systems, Formal Methods, Fault Tolerance',
    peerReviewGuidelines: 'Structured double-blind evaluation criteria covering novelty, soundness, and clarity.',
    publicationEthicsStatement: 'Adheres strictly to COPE ethical standards for conference proceedings.',
    plagiarismScreeningProcess: 'Submissions exceeding similarity thresholds undergo manual editorial investigation.',
    researchIntegrityGuidelines: 'Reproducible artifact evaluation badges and raw benchmark disclosure.',
    copyrightCollectionProcess: 'Signed electronic publishing license collected prior to camera-ready inclusion.',
    authorConsentProcess: 'All co-authors verify authorship and at least one author registers to present.',
    permissionsManagement: 'Authors submit written clearance for any third-party figures or tables.',
    aiUseDisclosurePolicy: 'Generative AI usage must be declared in acknowledgements; prohibited in peer review.',
    conflictOfInterestDeclaration: 'Chairs and PC members sign mandatory COI and confidentiality undertakings.',
    retractionAndCorrectionProcedures: 'Post-publication errata and retractions issued per publisher COPE protocol.',
    committeeMembers: [
      createValidCommitteeMember(),
      createValidCommitteeMember({
        id: 'cm-2',
        name: 'Dr. Claire Moreau',
        institution: 'INRIA Paris',
        country: 'France',
        officialEmail: 'claire.moreau@inria.fr',
        role: 'Program Chair',
      }),
    ],
    documents: [{ id: 'cdoc-1', fileName: 'cfp-draft.pdf' }],
    declarations: {
      publisherIndependentAssessmentAccepted: true,
      accuracyConfirmed: true,
      plagiarismAndEthicsCommitted: true,
      noIndexingGuaranteeAcknowledged: true,
      privacyConsentConfirmed: true,
    },
    ...overrides,
  };
}

describe('conferenceProposalSchema', () => {
  it('validates a complete first-edition conference proposal and applies optional defaults', () => {
    const parsed = conferenceProposalSchema.parse(createValidConferenceProposal());

    expect(parsed.conferenceAcronym).toBe('ICDDI 2027');
    expect(parsed.previousEditions).toBe('');
    expect(parsed.previousLocations).toBe('');
    expect(parsed.conferenceSecretary).toBe('');
    expect(parsed.expectedAcceptanceRateInput).toBe('');
    expect(parsed.otherProceedingsTypeSpecify).toBe('');
  });

  it('coerces string numbers across attendance, review, and proceedings volume metrics', () => {
    const parsed = conferenceProposalSchema.parse(
      createValidConferenceProposal({
        expectedParticipants: '220',
        expectedSubmissions: '160',
        expectedAcceptedPapers: '50',
        expectedAttendees: '200',
        minimumReviewersPerPaper: '3',
        programCommitteeSize: '42',
        estimatedPapersCount: '50',
        estimatedTotalPages: '520',
        numberOfVolumes: '2',
      }),
    );

    expect(parsed.expectedParticipants).toBe(220);
    expect(parsed.programCommitteeSize).toBe(42);
    expect(parsed.numberOfVolumes).toBe(2);
  });

  describe('technicalTrackSchema and conferenceCommitteeMemberSchema', () => {
    it('validates technical tracks and rejects short descriptions or empty tracks arrays', () => {
      expect(technicalTrackSchema.safeParse(createValidTrack()).success).toBe(true);
      expect(
        technicalTrackSchema.safeParse(createValidTrack({ trackTitle: 'AI' })).success,
      ).toBe(false);
      expect(
        technicalTrackSchema.safeParse(createValidTrack({ description: 'Too short' })).success,
      ).toBe(false);
      expect(
        conferenceProposalSchema.safeParse(createValidConferenceProposal({ technicalTracks: [] }))
          .success,
      ).toBe(false);
    });

    it('validates committee members and rejects invalid emails, roles, or < 2 committee members', () => {
      expect(conferenceCommitteeMemberSchema.safeParse(createValidCommitteeMember()).success).toBe(
        true,
      );
      expect(
        conferenceCommitteeMemberSchema.safeParse(
          createValidCommitteeMember({ officialEmail: 'invalid-email' }),
        ).success,
      ).toBe(false);
      expect(
        conferenceCommitteeMemberSchema.safeParse(
          createValidCommitteeMember({ role: 'Keynote Speaker' }),
        ).success,
      ).toBe(false);
      expect(
        conferenceCommitteeMemberSchema.safeParse(
          createValidCommitteeMember({ biography: 'Too short' }),
        ).success,
      ).toBe(false);

      expect(
        conferenceProposalSchema.safeParse(
          createValidConferenceProposal({ committeeMembers: [createValidCommitteeMember()] }),
        ).success,
      ).toBe(false);
    });
  });

  describe('dates, review thresholds, declarations, and CONFERENCE_STEP_FIELDS', () => {
    it('rejects missing schedule dates, invalid mode/frequency enums, or below-minimum review metrics', () => {
      const dateFields = [
        'conferenceStartDate',
        'conferenceEndDate',
        'submissionDeadline',
        'notificationDate',
        'cameraReadyDate',
        'expectedPublicationDate',
      ] as const;

      for (const dateField of dateFields) {
        expect(
          conferenceProposalSchema.safeParse(createValidConferenceProposal({ [dateField]: '' }))
            .success,
        ).toBe(false);
      }

      expect(
        conferenceProposalSchema.safeParse(
          createValidConferenceProposal({ conferenceMode: 'Asynchronous' }),
        ).success,
      ).toBe(false);
      expect(
        conferenceProposalSchema.safeParse(
          createValidConferenceProposal({ minimumReviewersPerPaper: 1 }),
        ).success,
      ).toBe(false);
      expect(
        conferenceProposalSchema.safeParse(
          createValidConferenceProposal({ programCommitteeSize: 4 }),
        ).success,
      ).toBe(false);
      expect(
        conferenceProposalSchema.safeParse(
          createValidConferenceProposal({ estimatedTotalPages: 30 }),
        ).success,
      ).toBe(false);
    });

    it('rejects any unconfirmed declaration in Step 10', () => {
      const declarationKeys = [
        'publisherIndependentAssessmentAccepted',
        'accuracyConfirmed',
        'plagiarismAndEthicsCommitted',
        'noIndexingGuaranteeAcknowledged',
        'privacyConsentConfirmed',
      ] as const;

      for (const key of declarationKeys) {
        const base = createValidConferenceProposal();
        expect(
          conferenceProposalSchema.safeParse({
            ...base,
            declarations: {
              ...base.declarations,
              [key]: false,
            },
          }).success,
        ).toBe(false);
      }
    });

    it('maps steps 1 through 10 in CONFERENCE_STEP_FIELDS exclusively to defined schema keys', () => {
      const stepNumbers = Object.keys(CONFERENCE_STEP_FIELDS).map(Number);
      expect(stepNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

      const validSchemaKeys = new Set(Object.keys(conferenceProposalSchema.shape));
      for (const fields of Object.values(CONFERENCE_STEP_FIELDS)) {
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) {
          expect(validSchemaKeys.has(field)).toBe(true);
        }
      }
    });
  });
});
