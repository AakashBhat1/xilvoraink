import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InboxCounts, InboxState, StaffOrder } from '@xilvoraink/contracts';
import { recheckSessionAfter, useAccount } from '../account/session';
import { apiGet, apiSend, describeError } from '../api/client';
import { useToast } from '../context/ToastContext';

export interface InboxFilter {
  q: string;
  state: InboxState;
  page: number;
}

// Under 'me', so that signing out or switching accounts removes it from memory.
const useStaffKey = () => {
  const { account } = useAccount();
  return ['me', account?.id, 'staff'] as const;
};

export function useInboxCounts() {
  const key = useStaffKey();
  return useQuery({
    queryKey: [...key, 'counts'] as const,
    queryFn: async ({ signal }) => (await apiGet<InboxCounts>('/staff/inbox', undefined, signal)).data,
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  });
}

/** One page of any staff list, such as `/staff/orders`. */
export function useInboxList<T>(path: string, params: Record<string, string>) {
  const key = useStaffKey();
  return useQuery({
    queryKey: [...key, path, params] as const,
    queryFn: ({ signal }) => apiGet<T[]>(path, new URLSearchParams(params), signal),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  });
}

export function useStaffOrder(number: string) {
  const key = useStaffKey();
  return useQuery({
    queryKey: [...key, '/staff/orders', number] as const,
    queryFn: async ({ signal }) =>
      (await apiGet<StaffOrder>(`/staff/orders/${number}`, undefined, signal)).data,
    refetchOnMount: 'always',
  });
}

interface StaffChange {
  method: 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: unknown;
  /** Shown once the server has saved the change. */
  done: string;
}

/** Saves a change, then reloads everything shown in the staff area. */
export function useStaffChange() {
  const key = useStaffKey();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  return useMutation({
    mutationFn: ({ method, path, body }: StaffChange) => apiSend(method, path, body),
    onSuccess: (_result, { done }) => showToast({ title: done, variant: 'success' }),
    onError: (error) => {
      recheckSessionAfter(queryClient, error);
      showToast({ title: 'Nothing was changed', message: describeError(error), variant: 'error' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
