import { beforeEach, describe, expect, it } from 'vitest';
import { SEEDED_PROPOSALS } from '../data/proposalSeeds';
import { generateProposalReferenceId } from '../services/proposalService';
import { useProposalStore } from '../store/useProposalStore';
import type {
  BookProposalData,
  ConferenceProposalData,
  JournalProposalData,
} from '@xilvoraink/contracts';

function getSeededBookData(): BookProposalData {
  const rec = SEEDED_PROPOSALS.find((p) => p.category === 'book');
  if (!rec || rec.category !== 'book') {
    throw new Error('Expected seeded book proposal record');
  }
  return structuredClone(rec.data);
}

function getSeededJournalData(): JournalProposalData {
  const rec = SEEDED_PROPOSALS.find((p) => p.category === 'journal');
  if (!rec || rec.category !== 'journal') {
    throw new Error('Expected seeded journal proposal record');
  }
  return structuredClone(rec.data);
}

function getSeededConferenceData(): ConferenceProposalData {
  const rec = SEEDED_PROPOSALS.find((p) => p.category === 'conference');
  if (!rec || rec.category !== 'conference') {
    throw new Error('Expected seeded conference proposal record');
  }
  return structuredClone(rec.data);
}

describe('generateProposalReferenceId & useProposalStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useProposalStore.setState({
      proposals: structuredClone(SEEDED_PROPOSALS),
      bookDraft: null,
      journalDraft: null,
      conferenceDraft: null,
    });
  });

  it('generates sequential reference IDs for Book, Journal, and Conference proposals', () => {
    expect(generateProposalReferenceId('book', SEEDED_PROPOSALS, 2026)).toBe('BOOK-2026-0002');
    expect(generateProposalReferenceId('journal', SEEDED_PROPOSALS, 2026)).toBe('JOUR-2026-0002');
    expect(generateProposalReferenceId('conference', SEEDED_PROPOSALS, 2026)).toBe(
      'CONF-2026-0002',
    );

    // Fresh year starts at 0001
    expect(generateProposalReferenceId('book', SEEDED_PROPOSALS, 2028)).toBe('BOOK-2028-0001');
    expect(generateProposalReferenceId('journal', [], 2026)).toBe('JOUR-2026-0001');
    expect(generateProposalReferenceId('conference', [], 2026)).toBe('CONF-2026-0001');
  });

  it('persists Book, Journal, and Conference drafts to localStorage and clears drafts on submission with sequential IDs', () => {
    const bookData = { ...getSeededBookData(), bookTitle: 'Draft Monograph on Formal Proofs' };
    const journalData = {
      ...getSeededJournalData(),
      proposedJournalTitle: 'Journal of Applied Quantum Verification',
    };
    const conferenceData = {
      ...getSeededConferenceData(),
      fullConferenceName: 'International Workshop on Verified Robotics',
      conferenceAcronym: 'IWVR 2026',
    };

    useProposalStore.getState().saveBookDraft(3, bookData);
    useProposalStore.getState().saveJournalDraft(4, journalData);
    useProposalStore.getState().saveConferenceDraft(5, conferenceData);

    expect(useProposalStore.getState().bookDraft?.step).toBe(3);
    expect(useProposalStore.getState().bookDraft?.data.bookTitle).toBe(
      'Draft Monograph on Formal Proofs',
    );
    expect(useProposalStore.getState().journalDraft?.step).toBe(4);
    expect(useProposalStore.getState().conferenceDraft?.step).toBe(5);

    const rawPersisted = window.localStorage.getItem('xilvora_proposals_store_v1');
    expect(rawPersisted).not.toBeNull();
    const parsedPersisted = JSON.parse(rawPersisted!) as {
      state: {
        bookDraft: { step: number; data: { bookTitle: string } } | null;
        journalDraft: { step: number; data: { proposedJournalTitle: string } } | null;
        conferenceDraft: { step: number; data: { conferenceAcronym: string } } | null;
      };
    };
    expect(parsedPersisted.state.bookDraft?.data.bookTitle).toBe(
      'Draft Monograph on Formal Proofs',
    );
    expect(parsedPersisted.state.journalDraft?.data.proposedJournalTitle).toBe(
      'Journal of Applied Quantum Verification',
    );
    expect(parsedPersisted.state.conferenceDraft?.data.conferenceAcronym).toBe('IWVR 2026');

    // Submitting proposals generates sequential IDs and clears each corresponding draft
    const year = new Date().getFullYear();
    const expectedBookSeq = year === 2026 ? '0002' : '0001';
    const expectedNextBookSeq = year === 2026 ? '0003' : '0002';

    const bookId1 = useProposalStore.getState().submitBookProposal(bookData);
    expect(bookId1).toBe(`BOOK-${year}-${expectedBookSeq}`);
    expect(useProposalStore.getState().bookDraft).toBeNull();

    const bookId2 = useProposalStore.getState().submitBookProposal(bookData);
    expect(bookId2).toBe(`BOOK-${year}-${expectedNextBookSeq}`);

    const journalId = useProposalStore.getState().submitJournalProposal(journalData);
    expect(journalId).toBe(`JOUR-${year}-${expectedBookSeq}`);
    expect(useProposalStore.getState().journalDraft).toBeNull();

    const conferenceId = useProposalStore.getState().submitConferenceProposal(conferenceData);
    expect(conferenceId).toBe(`CONF-${year}-${expectedBookSeq}`);
    expect(useProposalStore.getState().conferenceDraft).toBeNull();
  });
});
