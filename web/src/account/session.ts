import { queryOptions, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { Account, SessionState } from '@xilvoraink/contracts';
import { useEffect } from 'react';
import { ApiError, apiGet, apiSend, setShownAccount } from '../api/client';
import { useProposalStore } from '../store/useProposalStore';
import { usePublishingStore } from '../store/usePublishingStore';

export const sessionQuery = queryOptions({
  queryKey: ['session'] as const,
  queryFn: async ({ signal }) => (await apiGet<SessionState>('/auth/session', undefined, signal)).data,
  staleTime: 60_000,
  refetchOnWindowFocus: 'always',
});

export type SessionStatus = 'loading' | 'guest' | 'member' | 'unavailable';

export interface CurrentAccount {
  status: SessionStatus;
  account: Account | null;
  registrationOpen: boolean;
}

export function useAccount(): CurrentAccount {
  const { data, isError } = useQuery(sessionQuery);
  if (data) {
    return {
      status: data.account ? 'member' : 'guest',
      account: data.account,
      registrationOpen: data.registrationOpen,
    };
  }
  return { status: isError ? 'unavailable' : 'loading', account: null, registrationOpen: true };
}

function clearBrowserData(): void {
  usePublishingStore.getState().clearPersonalData();
  useProposalStore.getState().clearPersonalData();
}

/** Makes this browser hold data for `account` only, removing what belongs to anyone else. */
export function adoptAccount(account: Account | null): void {
  setShownAccount(account?.id ?? null);
  const { ownerId, setOwner } = usePublishingStore.getState();
  if (ownerId && ownerId !== account?.id) clearBrowserData();
  if (account && ownerId !== account.id) setOwner(account.id);
}

/** Shows a new sign-in state right away and drops everything loaded for the previous one. */
export function applyAccount(queryClient: QueryClient, account: Account | null): void {
  const previous = queryClient.getQueryData(sessionQuery.queryKey);
  adoptAccount(account);
  queryClient.setQueryData(sessionQuery.queryKey, {
    account,
    registrationOpen: previous?.registrationOpen ?? true,
  });
  if (previous?.account?.id !== account?.id) {
    queryClient.removeQueries({ queryKey: ['me'] });
  }
}

export async function signOut(queryClient: QueryClient): Promise<void> {
  await apiSend('POST', '/auth/sign-out');
  // Also when the page had not noticed who was signed in.
  clearBrowserData();
  applyAccount(queryClient, null);
}

/** Asks the server again who is signed in, after it refused a request for that reason. */
export function recheckSessionAfter(queryClient: QueryClient, error: unknown): void {
  if (error instanceof ApiError && (error.status === 401 || error.code === 'ACCOUNT_CHANGED')) {
    void queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
  }
}

/** Mounted once. Keeps this tab in step with the server and with other tabs. */
export function useSessionSync(): void {
  const queryClient = useQueryClient();
  const { data } = useQuery(sessionQuery);

  useEffect(() => {
    if (!data) return;
    adoptAccount(data.account);
    queryClient.removeQueries({
      predicate: ({ queryKey }) => queryKey[0] === 'me' && queryKey[1] !== data.account?.id,
    });
  }, [data, queryClient]);

  // Another tab signed in or out: its change to the stored owner arrives here.
  useEffect(
    () =>
      usePublishingStore.subscribe(({ ownerId }, previous) => {
        const shown = queryClient.getQueryData(sessionQuery.queryKey)?.account?.id ?? null;
        if (ownerId !== previous.ownerId && ownerId !== shown) {
          void queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
        }
      }),
    [queryClient],
  );
}
