import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

const CATALOGUE_STALE_MS = 5 * 60 * 1000;
const MAX_RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: CATALOGUE_STALE_MS,
        refetchOnWindowFocus: false,
        // A 4xx answer will not change on retry; network faults and 5xx might.
        retry: (failureCount, error) =>
          failureCount < MAX_RETRIES &&
          !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
}
