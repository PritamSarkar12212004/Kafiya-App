/**
 * @module core/constants/api
 *
 * Single source of truth for the Kafiya API origin, timeouts and caching
 * defaults. Change the production domain here only.
 */

export const API_PREFIX = '/api/v1';

/** Dev host machine (works on both emulator + USB device with `adb reverse tcp:4000 tcp:4000`). */
export const DEV_API_ORIGIN = 'http://localhost:4000';

/** Android emulator fallback when `adb reverse` is not active. */
export const EMULATOR_FALLBACK_ORIGIN = 'http://10.0.2.2:4000';

/** Production HTTPS domain — swap when the backend is deployed. */
export const PROD_API_ORIGIN = 'https://api.kafiya.app';

export const API_TIMEOUT_MS = 15000;

/** Retries for failed GETs (network/5xx only — 4xx never retried). */
export const API_RETRY_COUNT = 1;

/** Cached data is considered fresh for 60s, then revalidated in background. */
export const QUERY_STALE_TIME_MS = 60_000;

export const QUERY_GC_TIME_MS = 5 * 60_000;

export const RECIPE_PAGE_SIZE = 10;
export const COLLECTION_PAGE_SIZE = 12;
export const CATEGORY_LIST_LIMIT = 100;
