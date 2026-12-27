import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { browserStorage, followOtherTabs } from './browserStorage';
import {
  MAX_CART_QUANTITY,
  migratePersistedState,
  readPersistedState,
} from './persistedPublishingState';
import type { AuthorSubmissionDraft, DemoSubmissionRecord } from '../types/publishing';
import type {
  CookiePreferences,
  DemoCartItem,
  DemoOrder,
  ReadingPreferences,
  RecentlyViewedItem,
  SavedPublicationItem,
} from '../types/search';

const SEEDED_SUBMISSIONS: DemoSubmissionRecord[] = [
  {
    id: 'XLV-MS-2026-0412',
    manuscriptTitle:
      'Sparse Autoencoder Auditing of Cross-Modal Grounding in Multimodal Transformers',
    journalSlug: 'computational-intelligence-autonomous-systems',
    journalTitle: 'Computational Intelligence & Autonomous Systems',
    articleType: 'Original Research',
    submittedDate: '2026-01-14',
    lastUpdated: '2026-04-02',
    status: 'Accepted — In Production (Demo)',
    reviewProgressPercent: 100,
    editorialDecisionNote:
      'Demonstration record: Two independent referees recommended acceptance following minor calibration ablations.',
    abstract:
      'Evaluates monosemantic visual-textual latent decomposition inside late-fusion attention blocks.',
    keywords: ['Mechanistic Interpretability', 'Sparse Autoencoders', 'AI Auditing'],
    authorsSummary: 'Dr. Clara Linwood, Dr. Mei-Ling Choy',
  },
  {
    id: 'XLV-MS-2026-0839',
    manuscriptTitle:
      'Byzantine-Resilient Federated Calibration Across Multi-Hospital Imaging Nodes',
    journalSlug: 'journal-translational-biomedical-informatics',
    journalTitle: 'Journal of Translational & Biomedical Informatics',
    articleType: 'Original Research',
    submittedDate: '2026-03-04',
    lastUpdated: '2026-04-18',
    status: 'Under Peer Review (Demo)',
    reviewProgressPercent: 60,
    editorialDecisionNote:
      'Demonstration record: Assigned to Associate Editor; two external peer reviews currently in progress.',
    abstract:
      'Investigates robust aggregation operators for federated clinical calibration under adversarial label noise.',
    keywords: ['Federated Learning', 'Clinical AI', 'Calibration'],
    authorsSummary: 'Dr. Clara Linwood, Dr. Amara Osei',
  },
  {
    id: 'XLV-MS-2026-0917',
    manuscriptTitle:
      'Formal Verification Bounds for Compliant Tactile Grasp Controllers',
    journalSlug: 'robotics-autonomous-manipulation',
    journalTitle: 'Journal of Robotics & Autonomous Manipulation',
    articleType: 'Short Communication',
    submittedDate: '2026-04-09',
    lastUpdated: '2026-04-21',
    status: 'Minor Revision Requested (Demo)',
    reviewProgressPercent: 80,
    editorialDecisionNote:
      'Demonstration record: Referees requested expanded sensitivity table for soft-tissue friction bounds.',
    abstract:
      'Derives Lyapunov stability envelopes for visuotactile robotic manipulation in unstructured environments.',
    keywords: ['Tactile Robotics', 'Formal Verification', 'Control'],
    authorsSummary: 'Dr. Clara Linwood, Dr. Nadia Al-Mansoor',
  },
];

export interface PublishingStoreState {
  // Reading preferences
  readingPrefs: ReadingPreferences;
  setTextSize: (size: ReadingPreferences['textSize']) => void;
  toggleDyslexiaFriendly: () => void;

  // Saved items & history
  savedArticles: SavedPublicationItem[];
  toggleSaved: (
    item: Omit<SavedPublicationItem, 'savedAt'> & { savedAt?: string },
  ) => boolean;
  isSaved: (
    entityType: SavedPublicationItem['entityType'],
    slug: string,
  ) => boolean;

  recentlyViewed: RecentlyViewedItem[];
  recordView: (
    item: Omit<RecentlyViewedItem, 'viewedAt'> & { viewedAt?: string },
  ) => void;

  searchHistory: string[];
  addSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;

  // Cookie preferences
  cookiePreferences: CookiePreferences | null;
  updateCookiePreferences: (prefs: {
    analyticsDemo: boolean;
    personalizationDemo: boolean;
  }) => void;

  // Cart & Promo & Demo Orders
  demoCart: DemoCartItem[];
  promoCode: string;
  addToCart: (item: DemoCartItem) => void;
  updateCartQty: (
    bookSlug: string,
    format: DemoCartItem['format'],
    quantity: number,
  ) => void;
  changeCartFormat: (
    bookSlug: string,
    oldFormat: DemoCartItem['format'],
    newFormat: DemoCartItem['format'],
    newPriceUsd: number,
    newIsbn: string,
  ) => void;
  removeFromCart: (bookSlug: string, format: DemoCartItem['format']) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { valid: boolean; discountRate: number; message: string };
  orders: DemoOrder[];
  placeDemoOrder: (
    payload: Omit<DemoOrder, 'id' | 'placedAt' | 'isSimulated'>,
  ) => DemoOrder;

  /** Names this browser's guest data, so the server adds it to an account only once. */
  guestId: string;
  /** The account this browser's personal data belongs to; null while used by a guest. */
  ownerId: string | null;
  setOwner: (ownerId: string) => void;
  /** Changes whenever personal data is cleared, so forms still open in any tab start empty. */
  personalDataId: string;
  /** Removes everything about a person. Reading settings and the cookie choice stay. */
  clearPersonalData: () => void;
  clearSavedLibrary: () => void;

  // Manuscript submission draft & demo tracking
  submissionDraft: AuthorSubmissionDraft | null;
  saveSubmissionDraft: (draft: Omit<AuthorSubmissionDraft, 'updatedAt'>) => void;
  clearSubmissionDraft: () => void;
  submittedManuscripts: DemoSubmissionRecord[];
  addSubmittedManuscript: (record: DemoSubmissionRecord) => void;
}

/** Recording recent activity is allowed until the visitor turns it off. */
export const allowsPersonalization = (preferences: CookiePreferences | null): boolean =>
  preferences?.personalizationDemo ?? true;

const limitQuantity = (quantity: number): number =>
  Math.min(MAX_CART_QUANTITY, Math.trunc(quantity));

const NO_PERSONAL_DATA = {
  ownerId: null,
  savedArticles: [],
  recentlyViewed: [],
  searchHistory: [],
  demoCart: [],
  promoCode: '',
  orders: [],
  submissionDraft: null,
  submittedManuscripts: SEEDED_SUBMISSIONS,
} satisfies Partial<PublishingStoreState>;

export const usePublishingStore = create<PublishingStoreState>()(
  persist(
    (set, get) => ({
      readingPrefs: {
        textSize: 'standard',
        dyslexiaFriendly: false,
      },
      setTextSize: (textSize) =>
        set((state) => ({
          readingPrefs: { ...state.readingPrefs, textSize },
        })),
      toggleDyslexiaFriendly: () =>
        set((state) => ({
          readingPrefs: {
            ...state.readingPrefs,
            dyslexiaFriendly: !state.readingPrefs.dyslexiaFriendly,
          },
        })),

      savedArticles: [],
      toggleSaved: (item) => {
        const current = get().savedArticles;
        const exists = current.some(
          (entry) =>
            entry.entityType === item.entityType && entry.slug === item.slug,
        );
        const next = exists
          ? current.filter(
              (entry) =>
                !(entry.entityType === item.entityType && entry.slug === item.slug),
            )
          : [
              {
                ...item,
                savedAt: item.savedAt ?? new Date().toISOString(),
              },
              ...current,
            ];
        set({ savedArticles: next });
        return !exists;
      },
      isSaved: (entityType, slug) =>
        get().savedArticles.some(
          (entry) => entry.entityType === entityType && entry.slug === slug,
        ),

      recentlyViewed: [],
      recordView: (item) => {
        const current = get().recentlyViewed;
        const deduped = current.filter(
          (entry) =>
            !(entry.entityType === item.entityType && entry.slug === item.slug),
        );
        const next: RecentlyViewedItem[] = [
          {
            ...item,
            viewedAt: item.viewedAt ?? new Date().toISOString(),
          },
          ...deduped,
        ].slice(0, 15);
        set({ recentlyViewed: next });
      },

      searchHistory: [],
      addSearchQuery: (query) => {
        const trimmed = query.trim();
        if (!trimmed || !allowsPersonalization(get().cookiePreferences)) return;
        const deduped = get().searchHistory.filter(
          (q) => q.toLowerCase() !== trimmed.toLowerCase(),
        );
        set({ searchHistory: [trimmed, ...deduped].slice(0, 10) });
      },
      clearSearchHistory: () => set({ searchHistory: [] }),

      cookiePreferences: null,
      updateCookiePreferences: (prefs) =>
        set({
          cookiePreferences: {
            essential: true,
            analyticsDemo: prefs.analyticsDemo,
            personalizationDemo: prefs.personalizationDemo,
            updatedAt: new Date().toISOString(),
          },
        }),

      demoCart: [],
      promoCode: '',
      addToCart: (item) => {
        const current = get().demoCart;
        const idx = current.findIndex(
          (entry) =>
            entry.bookSlug === item.bookSlug && entry.format === item.format,
        );
        if (idx >= 0) {
          const updated = [...current];
          updated[idx] = {
            ...updated[idx],
            quantity: limitQuantity(updated[idx].quantity + Math.max(1, item.quantity)),
          };
          set({ demoCart: updated });
        } else {
          set({
            demoCart: [
              ...current,
              { ...item, quantity: limitQuantity(Math.max(1, item.quantity)) },
            ],
          });
        }
      },
      updateCartQty: (bookSlug, format, quantity) => {
        const current = get().demoCart;
        const next =
          quantity <= 0
            ? current.filter(
                (entry) =>
                  !(entry.bookSlug === bookSlug && entry.format === format),
              )
            : current.map((entry) =>
                entry.bookSlug === bookSlug && entry.format === format
                  ? { ...entry, quantity: limitQuantity(quantity) }
                  : entry,
              );
        set({ demoCart: next });
      },
      changeCartFormat: (
        bookSlug,
        oldFormat,
        newFormat,
        newPriceUsd,
        newIsbn,
      ) => {
        if (oldFormat === newFormat) return;
        const current = get().demoCart;
        const source = current.find(
          (item) => item.bookSlug === bookSlug && item.format === oldFormat,
        );
        if (!source) return;
        const withoutOld = current.filter(
          (item) => !(item.bookSlug === bookSlug && item.format === oldFormat),
        );
        const existingTarget = withoutOld.find(
          (item) => item.bookSlug === bookSlug && item.format === newFormat,
        );
        if (existingTarget) {
          set({
            demoCart: withoutOld.map((item) =>
              item.bookSlug === bookSlug && item.format === newFormat
                ? { ...item, quantity: limitQuantity(item.quantity + source.quantity) }
                : item,
            ),
          });
        } else {
          set({
            demoCart: [
              ...withoutOld,
              {
                ...source,
                format: newFormat,
                samplePriceUsd: newPriceUsd,
                sampleIsbn: newIsbn,
              },
            ],
          });
        }
      },
      removeFromCart: (bookSlug, format) =>
        set((state) => ({
          demoCart: state.demoCart.filter(
            (entry) =>
              !(entry.bookSlug === bookSlug && entry.format === format),
          ),
        })),
      clearCart: () => set({ demoCart: [], promoCode: '' }),
      applyPromoCode: (code) => {
        const normalized = code.trim().toUpperCase();
        if (normalized === 'SCHOLAR15') {
          set({ promoCode: 'SCHOLAR15' });
          return {
            valid: true,
            discountRate: 0.15,
            message: 'Promo SCHOLAR15 applied: 15% academic demonstration discount.',
          };
        }
        if (normalized === 'LIBRARY20') {
          set({ promoCode: 'LIBRARY20' });
          return {
            valid: true,
            discountRate: 0.2,
            message: 'Promo LIBRARY20 applied: 20% institutional demonstration discount.',
          };
        }
        if (!normalized) {
          set({ promoCode: '' });
          return { valid: false, discountRate: 0, message: 'Promo code cleared.' };
        }
        return {
          valid: false,
          discountRate: 0,
          message: 'Unrecognized code. Try SCHOLAR15 or LIBRARY20 (demo).',
        };
      },

      orders: [],
      placeDemoOrder: (payload) => {
        const order: DemoOrder = {
          ...payload,
          id: `XLV-ORD-${Math.floor(100000 + Math.random() * 899999)}`,
          placedAt: new Date().toISOString(),
          isSimulated: true,
        };
        set((state) => ({
          orders: [order, ...state.orders],
          demoCart: [],
          promoCode: '',
        }));
        return order;
      },

      guestId: crypto.randomUUID(),
      personalDataId: '',
      ownerId: null,
      setOwner: (ownerId) => set({ ownerId }),
      clearPersonalData: () =>
        set({
          ...NO_PERSONAL_DATA,
          guestId: crypto.randomUUID(),
          personalDataId: crypto.randomUUID(),
        }),
      clearSavedLibrary: () =>
        set({ savedArticles: [], recentlyViewed: [], guestId: crypto.randomUUID() }),

      submissionDraft: null,
      saveSubmissionDraft: (draft) =>
        set({
          submissionDraft: {
            ...draft,
            updatedAt: new Date().toISOString(),
          },
        }),
      clearSubmissionDraft: () => set({ submissionDraft: null }),

      submittedManuscripts: SEEDED_SUBMISSIONS,
      addSubmittedManuscript: (record) =>
        set((state) => ({
          submittedManuscripts: [record, ...state.submittedManuscripts],
          submissionDraft: null,
        })),
    }),
    {
      name: 'xilvora_publishing_store_v2',
      storage: createJSONStorage(() => browserStorage),
      version: 1,
      migrate: migratePersistedState,
      merge: (stored, current) => ({ ...current, ...readPersistedState(stored) }),
      partialize: (state) => ({
        readingPrefs: state.readingPrefs,
        savedArticles: state.savedArticles,
        recentlyViewed: state.recentlyViewed,
        searchHistory: state.searchHistory,
        cookiePreferences: state.cookiePreferences,
        demoCart: state.demoCart,
        promoCode: state.promoCode,
        orders: state.orders,
        guestId: state.guestId,
        personalDataId: state.personalDataId,
        ownerId: state.ownerId,
        submissionDraft: state.submissionDraft,
        submittedManuscripts: state.submittedManuscripts,
      }),
    },
  ),
);

followOtherTabs(usePublishingStore);
