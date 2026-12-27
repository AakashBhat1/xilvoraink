import { QueryClient } from '@tanstack/react-query';
import { ApiError, ApiTimeoutError } from './client';

const CATALOGUE_STALE_MS = 5 * 60 * 1000;
const MAX_RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: CATALOGUE_STALE_MS,
        refetchOnWindowFocus: false,
        // A 4xx answer will not change on retry, and a timeout has already kept the visitor waiting.
        retry: (failureCount, error) =>
          failureCount < MAX_RETRIES &&
          !(error instanceof ApiTimeoutError) &&
          !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
}
