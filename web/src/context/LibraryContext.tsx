import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { usePublishingStore } from '../store/usePublishingStore';
import type {
  CookiePreferences,
  DemoAccount,
  DemoCartItem,
  RecentlyViewedItem,
  SavedPublicationItem,
} from '../types/search';

export interface CookiePreferencesInput {
  analyticsDemo: boolean;
  personalizationDemo: boolean;
  essential?: true;
  updatedAt?: string;
}

export type RecentlyViewedInput = Omit<RecentlyViewedItem, 'viewedAt'> & {
  viewedAt?: string;
};

export type SavedPublicationInput = Omit<SavedPublicationItem, 'savedAt'> & {
  savedAt?: string;
};

export type DemoAccountInput = Omit<DemoAccount, 'isSignedIn' | 'signedInAt'> & {
  isSignedIn?: boolean;
  signedInAt?: string;
};

export interface LibraryContextValue {
  cookiePreferences: CookiePreferences | null;
  updateCookiePreferences: (prefs: CookiePreferencesInput) => void;
  recentlyViewed: RecentlyViewedItem[];
  recordView: (item: RecentlyViewedInput) => void;
  savedArticles: SavedPublicationItem[];
  toggleSaved: (item: SavedPublicationInput) => boolean;
  isSaved: (
    entityType: SavedPublicationItem['entityType'],
    slug: string,
  ) => boolean;
  searchHistory: string[];
  addSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  demoCart: DemoCartItem[];
  addToCart: (item: DemoCartItem) => void;
  updateCartQty: (
    bookSlug: string,
    format: DemoCartItem['format'],
    quantity: number,
  ) => void;
  removeFromCart: (bookSlug: string, format: DemoCartItem['format']) => void;
  clearCart: () => void;
  demoAccount: DemoAccount | null;
  signInDemo: (account: DemoAccountInput) => void;
  signOutDemo: () => void;
}

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const store = usePublishingStore();

  const value = useMemo<LibraryContextValue>(
    () => ({
      cookiePreferences: store.cookiePreferences,
      updateCookiePreferences: store.updateCookiePreferences,
      recentlyViewed: store.recentlyViewed,
      recordView: store.recordView,
      savedArticles: store.savedArticles,
      toggleSaved: store.toggleSaved,
      isSaved: store.isSaved,
      searchHistory: store.searchHistory,
      addSearchQuery: store.addSearchQuery,
      clearSearchHistory: store.clearSearchHistory,
      demoCart: store.demoCart,
      addToCart: store.addToCart,
      updateCartQty: store.updateCartQty,
      removeFromCart: store.removeFromCart,
      clearCart: store.clearCart,
      demoAccount: store.demoAccount,
      signInDemo: store.signInDemo,
      signOutDemo: store.signOutDemo,
    }),
    [
      store.cookiePreferences,
      store.updateCookiePreferences,
      store.recentlyViewed,
      store.recordView,
      store.savedArticles,
      store.toggleSaved,
      store.isSaved,
      store.searchHistory,
      store.addSearchQuery,
      store.clearSearchHistory,
      store.demoCart,
      store.addToCart,
      store.updateCartQty,
      store.removeFromCart,
      store.clearCart,
      store.demoAccount,
      store.signInDemo,
      store.signOutDemo,
    ],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}
