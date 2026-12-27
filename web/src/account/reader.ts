import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  GuestImportRequest,
  HistoryItem,
  HistoryItemInput,
  SavedItem,
  SavedItemInput,
} from '@xilvoraink/contracts';
import { useCallback, useEffect, useMemo } from 'react';
import { apiGet, apiSend, describeError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { allowsPersonalization, usePublishingStore } from '../store/usePublishingStore';
import { recheckSessionAfter, useAccount } from './session';

const NO_SAVED: SavedItem[] = [];
const NO_HISTORY: HistoryItem[] = [];

export interface ReaderLibrary {
  savedArticles: SavedItem[];
  recentlyViewed: HistoryItem[];
  /** 'error' means the lists could not be loaded, not that they are empty. */
  status: 'loading' | 'ready' | 'error';
  retry: () => void;
  /** Returns whether the item is saved afterwards; undefined when nothing could be changed. */
  toggleSaved: (item: SavedItemInput) => boolean | undefined;
  isSaved: (entityType: SavedItem['entityType'], slug: string) => boolean;
  clearSaved: () => void;
  recordView: (item: HistoryItemInput) => void;
}

const sameItem = (a: { entityType: string; slug: string }, b: { entityType: string; slug: string }) =>
  a.entityType === b.entityType && a.slug === b.slug;

/** Saved items and history: from the account when signed in, otherwise from this browser. */
export function useReaderLibraryState(): ReaderLibrary {
  const { status, account } = useAccount();
  const accountId = account?.id;
  const ownerId = usePublishingStore((s) => s.ownerId);
  // With data of a signed-in person here and no answer from the server, this is not a guest.
  const isGuest = status === 'guest' || (status !== 'member' && ownerId === null);
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const guestSaved = usePublishingStore((s) => s.savedArticles);
  const guestHistory = usePublishingStore((s) => s.recentlyViewed);
  const toggleGuestSaved = usePublishingStore((s) => s.toggleSaved);
  const recordGuestView = usePublishingStore((s) => s.recordView);

  const savedKey = useMemo(() => ['me', accountId, 'saved'] as const, [accountId]);
  const historyKey = useMemo(() => ['me', accountId, 'history'] as const, [accountId]);
  const saved = useQuery({
    queryKey: savedKey,
    queryFn: async ({ signal }) => (await apiGet<SavedItem[]>('/me/saved', undefined, signal)).data,
    enabled: accountId !== undefined,
  });
  const history = useQuery({
    queryKey: historyKey,
    queryFn: async ({ signal }) => (await apiGet<HistoryItem[]>('/me/history', undefined, signal)).data,
    enabled: accountId !== undefined,
  });

  const changeSaved = useMutation({
    mutationFn: ({ send }: { next: (items: SavedItem[]) => SavedItem[]; send: () => Promise<unknown> }) =>
      send(),
    onMutate: async ({ next }) => {
      await queryClient.cancelQueries({ queryKey: savedKey });
      const before = queryClient.getQueryData<SavedItem[]>(savedKey);
      // A list that is not loaded yet stays unknown, so it never looks like the whole library.
      if (before) queryClient.setQueryData<SavedItem[]>(savedKey, next(before));
      return { before };
    },
    onError: (error, _change, context) => {
      if (context?.before) queryClient.setQueryData(savedKey, context.before);
      recheckSessionAfter(queryClient, error);
      showToast({ title: 'Your library was not changed', message: describeError(error), variant: 'error' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: savedKey }),
  });
  const changeSavedItems = changeSaved.mutate;

  const savedArticles = isGuest ? guestSaved : (saved.data ?? NO_SAVED);
  const recentlyViewed = isGuest ? guestHistory : (history.data ?? NO_HISTORY);

  const failure = saved.error ?? history.error;
  useEffect(() => {
    if (failure) recheckSessionAfter(queryClient, failure);
  }, [failure, queryClient]);

  const readStatus = (): ReaderLibrary['status'] => {
    if (isGuest) return 'ready';
    if (status === 'unavailable' || failure) return 'error';
    return saved.data && history.data ? 'ready' : 'loading';
  };
  const libraryStatus = readStatus();
  const retry = useCallback(() => {
    void queryClient.resetQueries({
      predicate: ({ queryKey, state }) =>
        state.status === 'error' && (queryKey[0] === 'me' || queryKey[0] === 'session'),
    });
  }, [queryClient]);

  const isSaved = useCallback(
    (entityType: SavedItem['entityType'], slug: string) =>
      savedArticles.some((entry) => sameItem(entry, { entityType, slug })),
    [savedArticles],
  );

  const toggleSaved = useCallback(
    (item: SavedItemInput): boolean | undefined => {
      if (isGuest) return toggleGuestSaved(item);
      if (!accountId) {
        showToast({
          title: 'Not saved',
          message: 'We could not check your sign-in. Please try again in a moment.',
          variant: 'error',
        });
        return undefined;
      }
      // Older saved entries carry `savedAt`, which the server sets itself.
      const { entityType, slug, title, url, authorsLabel, year, sampleDoi } = item;
      const input: SavedItemInput = { entityType, slug, title, url, authorsLabel, year, sampleDoi };
      const adding = !isSaved(entityType, slug);
      changeSavedItems(
        adding
          ? {
              next: (items) => [{ ...input, savedAt: new Date().toISOString() }, ...items],
              send: () => apiSend('POST', '/me/saved', input),
            }
          : {
              next: (items) => items.filter((entry) => !sameItem(entry, item)),
              send: () => apiSend('DELETE', `/me/saved/${entityType}/${encodeURIComponent(slug)}`),
            },
      );
      return adding;
    },
    [accountId, changeSavedItems, isGuest, isSaved, showToast, toggleGuestSaved],
  );

  const clearSaved = useCallback(() => {
    if (accountId) {
      changeSavedItems({ next: () => [], send: () => apiSend('DELETE', '/me/saved') });
    } else if (isGuest) {
      usePublishingStore.setState({ savedArticles: [] });
    }
  }, [accountId, changeSavedItems, isGuest]);

  const recordView = useCallback(
    (item: HistoryItemInput): void => {
      if (!allowsPersonalization(usePublishingStore.getState().cookiePreferences)) return;
      if (isGuest) {
        recordGuestView(item);
      } else if (accountId) {
        apiSend('POST', '/me/history', item)
          .then(() => queryClient.invalidateQueries({ queryKey: historyKey }))
          .catch((error: unknown) => {
            recheckSessionAfter(queryClient, error);
            console.warn('Reading history was not updated', error);
          });
      }
    },
    [accountId, historyKey, isGuest, queryClient, recordGuestView],
  );

  return useMemo(
    () => ({
      savedArticles,
      recentlyViewed,
      status: libraryStatus,
      retry,
      toggleSaved,
      isSaved,
      clearSaved,
      recordView,
    }),
    [savedArticles, recentlyViewed, libraryStatus, retry, toggleSaved, isSaved, clearSaved, recordView],
  );
}

/** Items saved in this browser before signing in, and the choice to add or discard them. */
export function useGuestItems() {
  const { account } = useAccount();
  const queryClient = useQueryClient();
  const saved = usePublishingStore((s) => s.savedArticles);
  const history = usePublishingStore((s) => s.recentlyViewed);
  const guestId = usePublishingStore((s) => s.guestId);
  const discard = usePublishingStore((s) => s.clearSavedLibrary);

  const add = useMutation({
    mutationFn: () => {
      const request: GuestImportRequest = {
        guestId,
        savedItems: saved.map(({ entityType, slug, title, url, authorsLabel, year, sampleDoi }) => ({
          entityType, slug, title, url, authorsLabel, year, sampleDoi,
        })),
        history: history.map(({ entityType, slug, title, url, subtitle }) => ({
          entityType, slug, title, url, subtitle,
        })),
      };
      return apiSend<{ imported: boolean }>('POST', '/me/guest-import', request);
    },
    onSuccess: () => {
      discard();
      return queryClient.invalidateQueries({ queryKey: ['me', account?.id] });
    },
    onError: (error) => recheckSessionAfter(queryClient, error),
  });

  return { savedCount: saved.length, viewedCount: history.length, add, discard };
}
