import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';
import {
  API_RETRY_COUNT,
  QUERY_GC_TIME_MS,
  QUERY_STALE_TIME_MS,
} from '../constants/api.constants';

/**
 * App-wide React Query client.
 *
 * - 60s stale window → navigating back to a screen reuses cache instantly,
 *   so skeletons only appear on the very first load.
 * - Network failures retried once; 4xx never retried.
 * - Screen reader friendly: no refetch on window focus (mobile).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME_MS,
      gcTime: QUERY_GC_TIME_MS,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.isClientError) return false;
        return failureCount < API_RETRY_COUNT;
      },
    },
  },
});
