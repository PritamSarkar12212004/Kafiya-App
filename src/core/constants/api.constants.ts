export const API_PREFIX = '/api/v1';
export const DEV_API_ORIGIN = 'https://kafiya-be.wishboxpaperdecorcompany.com';
export const EMULATOR_FALLBACK_ORIGIN =
  'https://kafiya-be.wishboxpaperdecorcompany.com';
export const PROD_API_ORIGIN = 'https://kafiya-be.wishboxpaperdecorcompany.com';

export const DEV_WEB_ORIGIN = 'https://www.kafiya.wishboxpaperdecorcompany.com';
export const PROD_WEB_ORIGIN =
  'https://www.kafiya.wishboxpaperdecorcompany.com';
export const WEB_ORIGIN = __DEV__ ? DEV_WEB_ORIGIN : PROD_WEB_ORIGIN;

export const policyWebUrl = (slug: string): string =>
  `${WEB_ORIGIN}/policies/${encodeURIComponent(slug)}`;
export const deletionWebUrl = (): string => `${WEB_ORIGIN}/delete-account`;
export const API_TIMEOUT_MS = 15000;
export const API_RETRY_COUNT = 1;
export const QUERY_STALE_TIME_MS = 60_000;
export const QUERY_GC_TIME_MS = 5 * 60_000;
export const RECIPE_PAGE_SIZE = 10;
export const COLLECTION_PAGE_SIZE = 12;
export const CATEGORY_LIST_LIMIT = 100;
