import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { browserStorage, followOtherTabs } from './browserStorage';
import { SEEDED_PROPOSALS, type AnyProposalRecord } from '../data/proposalSeeds';
import { generateProposalReferenceId } from '../services/proposalService';
import type {
  BookProposalData,
  ConferenceProposalData,
  EditorialComment,
  EditorialDecision,
  JournalProposalData,
  ProposalCategory,
  ProposalNotification,
  ProposalReview,
  ProposalStatus,
} from '@xilvoraink/contracts';

export interface SavedProposalDraft<T> {
  step: number;
  data: T;
  updatedAt: string;
}

export interface ProposalStoreState {
  proposals: AnyProposalRecord[];
  bookDraft: SavedProposalDraft<BookProposalData> | null;
  journalDraft: SavedProposalDraft<JournalProposalData> | null;
  conferenceDraft: SavedProposalDraft<ConferenceProposalData> | null;
  notifications: ProposalNotification[];

  saveBookDraft: (step: number, data: BookProposalData) => void;
  clearBookDraft: () => void;
  saveJournalDraft: (step: number, data: JournalProposalData) => void;
  clearJournalDraft: () => void;
  saveConferenceDraft: (step: number, data: ConferenceProposalData) => void;
  clearConferenceDraft: () => void;

  submitBookProposal: (data: BookProposalData) => string;
  submitJournalProposal: (data: JournalProposalData) => string;
  submitConferenceProposal: (data: ConferenceProposalData) => string;

  findProposalsByQuery: (query: string) => AnyProposalRecord[];
  getProposalById: (referenceId: string) => AnyProposalRecord | undefined;

  // Editorial admin actions (demonstration role)
  updateProposalStatus: (
    referenceId: string,
    nextStatus: ProposalStatus,
    stageLabel: string,
    actor: string,
    note: string,
  ) => void;
  addEditorialComment: (
    referenceId: string,
    comment: Omit<EditorialComment, 'id' | 'timestamp'>,
  ) => void;
  assignProposalReviewers: (referenceId: string, reviewers: string[]) => void;
  updatePendingRequirements: (referenceId: string, requirements: string[]) => void;
  saveProposalReview: (
    referenceId: string,
    review: Omit<ProposalReview, 'id' | 'proposalId' | 'updatedAt'>,
  ) => void;
  recordEditorialDecision: (
    referenceId: string,
    decision: Omit<EditorialDecision, 'id' | 'timestamp'>,
    resultingStatus?: ProposalStatus,
  ) => void;
  markProposalNotificationRead: (id: string) => void;
  /** Removes drafts and proposals written in this browser. */
  clearPersonalData: () => void;
}

const DEPARTMENT_BY_CATEGORY: Record<ProposalCategory, string> = {
  book: 'Books Commissioning Desk (Demo)',
  journal: 'Journals Portfolio & Strategy Board (Demo)',
  conference: 'Conference Proceedings & Symposia Desk (Demo)',
};

/** Drops stored parts that are not the shape the pages expect. */
function readProposalState(stored: unknown): Partial<ProposalStoreState> {
  if (typeof stored !== 'object' || stored === null) return {};
  const { proposals, bookDraft, journalDraft, conferenceDraft, notifications } =
    stored as Partial<ProposalStoreState>;
  const isList = (value: unknown): boolean =>
    Array.isArray(value) && value.every((entry) => typeof entry === 'object' && entry !== null);
  // null counts: it means another tab cleared the draft.
  const isDraft = (draft: unknown): boolean =>
    draft === null ||
    (typeof draft === 'object' && draft !== null && 'data' in draft && Boolean(draft.data));
  return {
    ...(isList(proposals) ? { proposals } : {}),
    ...(isList(notifications) ? { notifications } : {}),
    ...(isDraft(bookDraft) ? { bookDraft } : {}),
    ...(isDraft(journalDraft) ? { journalDraft } : {}),
    ...(isDraft(conferenceDraft) ? { conferenceDraft } : {}),
  };
}

const INITIAL_DATA: Pick<
  ProposalStoreState,
  'proposals' | 'bookDraft' | 'journalDraft' | 'conferenceDraft' | 'notifications'
> = {
  proposals: SEEDED_PROPOSALS,
  bookDraft: null,
  journalDraft: null,
  conferenceDraft: null,
  notifications: [
    {
      id: 'p-notif-1',
      proposalId: 'BOOK-2026-0001',
      title: 'Demo Status Update: BOOK-2026-0001 Under External Review',
      message: 'Two independent external commissioning referees assigned (simulated).',
      createdAt: '2026-04-12T14:30:00.000Z',
      read: false,
    },
    {
      id: 'p-notif-2',
      proposalId: 'JOUR-2026-0001',
      title: 'Demo Editorial Inquiry: JOUR-2026-0001',
      message: 'Journals Strategy Desk requested regional Associate Editor confirmations.',
      createdAt: '2026-04-16T10:06:00.000Z',
      read: false,
    },
  ],
};

export const useProposalStore = create<ProposalStoreState>()(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,
      clearPersonalData: () => set({ ...INITIAL_DATA }),

      saveBookDraft: (step, data) =>
        set({
          bookDraft: { step, data, updatedAt: new Date().toISOString() },
        }),
      clearBookDraft: () => set({ bookDraft: null }),

      saveJournalDraft: (step, data) =>
        set({
          journalDraft: { step, data, updatedAt: new Date().toISOString() },
        }),
      clearJournalDraft: () => set({ journalDraft: null }),

      saveConferenceDraft: (step, data) =>
        set({
          conferenceDraft: { step, data, updatedAt: new Date().toISOString() },
        }),
      clearConferenceDraft: () => set({ conferenceDraft: null }),

      submitBookProposal: (data) => {
        const now = new Date().toISOString();
        const existing = get().proposals;
        const referenceId = generateProposalReferenceId('book', existing);
        const primaryContact =
          data.contributors.find((c) => c.isCorresponding) ?? data.contributors[0];

        const record: AnyProposalRecord = {
          referenceId,
          category: 'book',
          title: data.bookTitle,
          proposerName: primaryContact?.fullName ?? 'Prospective Author',
          proposerEmail: primaryContact?.officialEmail ?? 'author@example.edu',
          submittedAt: now,
          lastUpdatedAt: now,
          status: 'Submitted',
          editorialDepartment: DEPARTMENT_BY_CATEGORY.book,
          currentStage: 'Proposal Submitted — Awaiting Initial Screening',
          pendingRequirements: [],
          assignedReviewers: [],
          statusHistory: [
            {
              id: `sh-${Date.now()}`,
              status: 'Submitted',
              stageLabel: 'Proposal Submitted',
              actor: primaryContact?.fullName ?? 'Proposer',
              timestamp: now,
              note: `Book proposal (${data.bookType}) submitted via frontend demonstration workflow.`,
              isSimulated: true,
            },
          ],
          comments: [],
          decisions: [],
          reviews: [],
          isSimulated: true,
          data,
        };

        set((state) => ({
          proposals: [record, ...state.proposals],
          bookDraft: null,
          notifications: [
            {
              id: `p-notif-${Date.now()}`,
              proposalId: referenceId,
              title: `Book Proposal Logged (${referenceId})`,
              message: `"${data.bookTitle}" saved locally in demonstration tracking store.`,
              createdAt: now,
              read: false,
            },
            ...state.notifications,
          ],
        }));

        return referenceId;
      },

      submitJournalProposal: (data) => {
        const now = new Date().toISOString();
        const existing = get().proposals;
        const referenceId = generateProposalReferenceId('journal', existing);
        const eic =
          data.boardMembers.find(
            (m) => m.proposedEditorialRole === 'Proposed Editor-in-Chief',
          ) ?? data.boardMembers[0];

        const record: AnyProposalRecord = {
          referenceId,
          category: 'journal',
          title: data.proposedJournalTitle,
          proposerName: eic?.fullName ?? 'Proposed Editor-in-Chief',
          proposerEmail: eic?.officialEmail ?? 'editor@example.edu',
          submittedAt: now,
          lastUpdatedAt: now,
          status: 'Submitted',
          editorialDepartment: DEPARTMENT_BY_CATEGORY.journal,
          currentStage: 'Proposal Submitted — Awaiting Portfolio Screening',
          pendingRequirements: [],
          assignedReviewers: [],
          statusHistory: [
            {
              id: `sh-${Date.now()}`,
              status: 'Submitted',
              stageLabel: 'Journal Proposal Submitted',
              actor: eic?.fullName ?? 'Proposed EIC',
              timestamp: now,
              note: `New journal proposal (${data.publicationModel}, ${data.publicationFrequency}) logged for evaluation.`,
              isSimulated: true,
            },
          ],
          comments: [],
          decisions: [],
          reviews: [],
          isSimulated: true,
          data,
        };

        set((state) => ({
          proposals: [record, ...state.proposals],
          journalDraft: null,
          notifications: [
            {
              id: `p-notif-${Date.now()}`,
              proposalId: referenceId,
              title: `Journal Proposal Logged (${referenceId})`,
              message: `"${data.proposedJournalTitle}" saved locally in demonstration tracking store.`,
              createdAt: now,
              read: false,
            },
            ...state.notifications,
          ],
        }));

        return referenceId;
      },

      submitConferenceProposal: (data) => {
        const now = new Date().toISOString();
        const existing = get().proposals;
        const referenceId = generateProposalReferenceId('conference', existing);

        const record: AnyProposalRecord = {
          referenceId,
          category: 'conference',
          title: `${data.fullConferenceName} (${data.conferenceAcronym})`,
          proposerName: data.conferenceChair || data.programChair,
          proposerEmail: data.officialEmail,
          submittedAt: now,
          lastUpdatedAt: now,
          status: 'Submitted',
          editorialDepartment: DEPARTMENT_BY_CATEGORY.conference,
          currentStage: 'Proposal Submitted — Awaiting Conference Legitimacy Screening',
          pendingRequirements: [],
          assignedReviewers: [],
          statusHistory: [
            {
              id: `sh-${Date.now()}`,
              status: 'Submitted',
              stageLabel: 'Conference Proposal Submitted',
              actor: data.conferenceChair || 'Conference Organizer',
              timestamp: now,
              note: `Conference proceedings proposal (${data.proceedingsType}) submitted for independent evaluation.`,
              isSimulated: true,
            },
          ],
          comments: [],
          decisions: [],
          reviews: [],
          isSimulated: true,
          data,
        };

        set((state) => ({
          proposals: [record, ...state.proposals],
          conferenceDraft: null,
          notifications: [
            {
              id: `p-notif-${Date.now()}`,
              proposalId: referenceId,
              title: `Conference Proposal Logged (${referenceId})`,
              message: `"${data.conferenceAcronym}" proceedings proposal saved locally in demonstration store.`,
              createdAt: now,
              read: false,
            },
            ...state.notifications,
          ],
        }));

        return referenceId;
      },

      findProposalsByQuery: (query) => {
        const q = query.trim().toLowerCase();
        if (!q) return get().proposals;
        return get().proposals.filter(
          (p) =>
            p.referenceId.toLowerCase().includes(q) ||
            p.proposerEmail.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.proposerName.toLowerCase().includes(q),
        );
      },

      getProposalById: (referenceId) => {
        const clean = referenceId.trim().toLowerCase();
        return get().proposals.find((p) => p.referenceId.toLowerCase() === clean);
      },

      updateProposalStatus: (referenceId, nextStatus, stageLabel, actor, note) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) =>
            p.referenceId !== referenceId
              ? p
              : ({
                  ...p,
                  status: nextStatus,
                  currentStage: stageLabel,
                  lastUpdatedAt: now,
                  statusHistory: [
                    ...p.statusHistory,
                    {
                      id: `sh-${Date.now()}`,
                      status: nextStatus,
                      stageLabel,
                      actor,
                      timestamp: now,
                      note,
                      isSimulated: true,
                    },
                  ],
                } as AnyProposalRecord),
          ),
        }));
      },

      addEditorialComment: (referenceId, comment) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) =>
            p.referenceId !== referenceId
              ? p
              : {
                  ...p,
                  lastUpdatedAt: now,
                  comments: [
                    ...p.comments,
                    {
                      ...comment,
                      id: `cm-${Date.now()}`,
                      timestamp: now,
                    },
                  ],
                },
          ),
        }));
      },

      assignProposalReviewers: (referenceId, reviewers) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) =>
            p.referenceId !== referenceId
              ? p
              : {
                  ...p,
                  lastUpdatedAt: now,
                  assignedReviewers: reviewers,
                },
          ),
        }));
      },

      updatePendingRequirements: (referenceId, requirements) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) =>
            p.referenceId !== referenceId
              ? p
              : {
                  ...p,
                  lastUpdatedAt: now,
                  pendingRequirements: requirements,
                },
          ),
        }));
      },

      saveProposalReview: (referenceId, review) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) =>
            p.referenceId !== referenceId
              ? p
              : {
                  ...p,
                  lastUpdatedAt: now,
                  reviews: [
                    {
                      ...review,
                      id: `rev-${Date.now()}`,
                      proposalId: referenceId,
                      updatedAt: now,
                    },
                    ...p.reviews,
                  ],
                },
          ),
        }));
      },

      recordEditorialDecision: (referenceId, decision, resultingStatus) => {
        const now = new Date().toISOString();
        set((state) => ({
          proposals: state.proposals.map((p) => {
            if (p.referenceId !== referenceId) return p;
            const nextStatus = resultingStatus ?? p.status;
            return {
              ...p,
              status: nextStatus,
              currentStage: `Decision Recorded: ${decision.decision}`,
              lastUpdatedAt: now,
              decisions: [
                ...p.decisions,
                {
                  ...decision,
                  id: `dec-${Date.now()}`,
                  timestamp: now,
                },
              ],
              statusHistory: [
                ...p.statusHistory,
                {
                  id: `sh-${Date.now()}`,
                  status: nextStatus,
                  stageLabel: decision.decision,
                  actor: decision.decidedBy,
                  timestamp: now,
                  note: decision.rationale,
                  isSimulated: true,
                },
              ],
            } as AnyProposalRecord;
          }),
        }));
      },

      markProposalNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),
    }),
    {
      name: 'xilvora_proposals_store_v1',
      storage: createJSONStorage(() => browserStorage),
      merge: (stored, current) => ({ ...current, ...readProposalState(stored) }),
      version: 1,
    },
  ),
);

followOtherTabs(useProposalStore);
