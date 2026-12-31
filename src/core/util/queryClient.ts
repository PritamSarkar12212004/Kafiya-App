import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';
import {
  API_RETRY_COUNT,
  QUERY_GC_TIME_MS,
  QUERY_STALE_TIME_MS,
} from '../constants/api.constants';

const CACHE_STORAGE_KEY = '@kafiya/query_cache_v1';
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const PERSIST_DEBOUNCE_MS = 1500;
const MAX_PERSISTED_ENTRIES = 25;
const MAX_PERSISTED_BYTES = 450_000;
const PERSISTABLE_ROOT_KEYS = new Set([
  'recipes',
  'categories',
  'locales',
  'app-config',
  'feed',
]);

type CachedEntry = {
  queryKey: readonly unknown[];
  data: unknown;
  updatedAt: number;
};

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

export async function clearPersistedQueryCache(): Promise<void> {
  queryClient.clear();
  await AsyncStorage.removeItem(CACHE_STORAGE_KEY).catch(() => {});
}

/**
 * Restores non-sensitive catalog queries from AsyncStorage so offline cold
 * launches render cached recipes instead of an empty skeleton screen.
 */
export async function hydrateQueryCache(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const entries = JSON.parse(raw) as CachedEntry[];
    if (!Array.isArray(entries)) return;

    const cutoff = Date.now() - CACHE_MAX_AGE_MS;
    for (const entry of entries) {
      if (
        Array.isArray(entry.queryKey) &&
        entry.updatedAt >= cutoff &&
        entry.data !== undefined
      ) {
        const existingState = queryClient.getQueryState(entry.queryKey);
        if (existingState && existingState.dataUpdatedAt >= entry.updatedAt) {
          continue;
        }
        queryClient.setQueryData(entry.queryKey, entry.data, {
          updatedAt: entry.updatedAt,
        });
      }
    }
  } catch {
    // Ignore corrupt cache entries.
  }
}

/**
 * Subscribes to React Query cache updates and persists public catalog entries
 * to AsyncStorage on a debounce timer (bounded to avoid Android SQLite 2 MB limits).
 */
export function subscribeQueryCachePersistence(): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    const now = Date.now();
    const cutoff = now - CACHE_MAX_AGE_MS;
    const candidates: CachedEntry[] = [];

    for (const query of queryClient.getQueryCache().getAll()) {
      const rootKey = query.queryKey[0];
      if (
        typeof rootKey === 'string' &&
        PERSISTABLE_ROOT_KEYS.has(rootKey) &&
        query.state.status === 'success' &&
        query.state.data !== undefined &&
        query.state.dataUpdatedAt >= cutoff
      ) {
        candidates.push({
          queryKey: query.queryKey,
          data: query.state.data,
          updatedAt: query.state.dataUpdatedAt,
        });
      }
    }

    // Keep the most recently updated entries within size & count caps.
    candidates.sort((a, b) => b.updatedAt - a.updatedAt);
    const bounded: CachedEntry[] = [];
    let approxBytes = 2;

    for (const entry of candidates) {
      if (bounded.length >= MAX_PERSISTED_ENTRIES) break;
      const serialized = JSON.stringify(entry);
      if (approxBytes + serialized.length + 1 > MAX_PERSISTED_BYTES) continue;
      bounded.push(entry);
      approxBytes += serialized.length + 1;
    }

    AsyncStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(bounded)).catch(
      () => {},
    );
  };

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success') return;
    const rootKey = event.query.queryKey[0];
    if (typeof rootKey !== 'string' || !PERSISTABLE_ROOT_KEYS.has(rootKey)) {
      return;
    }
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, PERSIST_DEBOUNCE_MS);
  });

  return () => {
    if (timer) clearTimeout(timer);
    unsubscribe();
  };
}
