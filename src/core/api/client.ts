/**
 * @module core/api/client
 *
 * Axios instance bound to the Kafiya backend.
 *
 * - Dev: `localhost:4000` (works with `adb reverse tcp:4000 tcp:4000`).
 * - Android emulator: automatically falls back to `10.0.2.2:4000` when the
 *   first request fails without a response (adb reverse not active).
 * - Production: {@link PROD_API_ORIGIN}.
 *
 * Every failure is normalized into {@link ApiError} so hooks/screens never
 * have to inspect axios internals.
 */
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import {
  API_PREFIX,
  API_TIMEOUT_MS,
  DEV_API_ORIGIN,
  EMULATOR_FALLBACK_ORIGIN,
  PROD_API_ORIGIN,
} from '../constants/api.constants';
import { authStore } from '../store/authStore';
import { localeStore } from '../store/localeStore';

export const API_ORIGIN = __DEV__ ? DEV_API_ORIGIN : PROD_API_ORIGIN;

let activeOrigin = API_ORIGIN;

/**
 * Origin changes when the Android emulator fallback kicks in. Anything holding
 * a long-lived connection (the Socket.IO client) must move with it, otherwise
 * it keeps retrying a host the API already gave up on.
 */
const originListeners = new Set<(origin: string) => void>();

function setActiveOrigin(next: string): void {
  if (next === activeOrigin) return;
  activeOrigin = next;
  originListeners.forEach(listener => listener(next));
}

export function onApiOriginChange(listener: (origin: string) => void): () => void {
  originListeners.add(listener);
  return () => {
    originListeners.delete(listener);
  };
}

/** Current origin — may differ from {@link API_ORIGIN} after emulator fallback. */
export const getApiOrigin = (): string => activeOrigin;

export const getApiBaseUrl = (): string => `${activeOrigin}${API_PREFIX}`;

export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;

  constructor(message: string, status: number | null = null, code: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  /** 4xx errors are deterministic — retrying them is pointless. */
  get isClientError(): boolean {
    return this.status !== null && this.status >= 400 && this.status < 500;
  }
}

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.baseURL = getApiBaseUrl();
  const { accessToken } = authStore.getSnapshot();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if ((config.method ?? 'get').toLowerCase() === 'get') {
    const lang = localeStore.getSnapshot();
    config.params = { lang, ...(config.params ?? {}) };
  }
  return config;
});

type RetryableConfig = InternalAxiosRequestConfig & {
  _fallbackRetry?: boolean;
  _authRetry?: boolean;
};

const PUBLIC_AUTH_ENDPOINTS = new Set([
  '/auth/otp/request',
  '/auth/otp/resend',
  '/auth/otp/verify',
  '/auth/google',
  '/auth/demo-login',
  '/auth/refresh',
]);

function isPublicAuthUrl(url?: string): boolean {
  if (!url) return false;
  const path = url.split('?')[0] ?? '';
  return PUBLIC_AUTH_ENDPOINTS.has(path);
}

/**
 * Single-flight mutex for refresh token rotation. The backend deletes the old
 * refresh token on first use, so concurrent 401s must await one shared refresh
 * request instead of racing and wiping the newly minted session.
 */
let inflightRefreshPromise: Promise<string> | null = null;

async function refreshAccessTokenSingleFlight(): Promise<string> {
  if (inflightRefreshPromise) return inflightRefreshPromise;

  const { refreshToken } = authStore.getSnapshot();
  if (!refreshToken) {
    authStore.clearSession();
    throw new Error('No refresh token available');
  }

  inflightRefreshPromise = axios
    .post<{ data: { user: any; accessToken: string; refreshToken: string } }>(
      `${getApiBaseUrl()}/auth/refresh`,
      { refreshToken },
      { timeout: 15_000 },
    )
    .then((refreshRes) => {
      authStore.setSession(refreshRes.data.data);
      return refreshRes.data.data.accessToken;
    })
    .catch((err) => {
      authStore.clearSession();
      throw err;
    })
    .finally(() => {
      inflightRefreshPromise = null;
    });

  return inflightRefreshPromise;
}

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    const shouldTryEmulatorFallback =
      __DEV__ &&
      Platform.OS === 'android' &&
      DEV_API_ORIGIN !== EMULATOR_FALLBACK_ORIGIN &&
      activeOrigin === DEV_API_ORIGIN &&
      !error.response &&
      !!originalRequest &&
      !originalRequest._fallbackRetry;

    if (shouldTryEmulatorFallback && originalRequest) {
      originalRequest._fallbackRetry = true;
      setActiveOrigin(EMULATOR_FALLBACK_ORIGIN);
      originalRequest.baseURL = getApiBaseUrl();
      return apiClient(originalRequest);
    }

    const is401 = error.response?.status === 401;
    const isPublicAuth = isPublicAuthUrl(originalRequest?.url);

    if (is401 && !isPublicAuth && originalRequest && !originalRequest._authRetry) {
      originalRequest._authRetry = true;
      try {
        const nextAccessToken = await refreshAccessTokenSingleFlight();
        originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
        return apiClient(originalRequest);
      } catch {
        // Session already cleared inside refreshAccessTokenSingleFlight.
      }
    }

    return Promise.reject(toApiError(error));
  },
);

function toApiError(error: AxiosError): ApiError {
  if (error.code === 'ECONNABORTED') {
    return new ApiError('Request timed out. Check the backend connection.', null, 'TIMEOUT');
  }

  const body = error.response?.data as
    | { message?: string; code?: string; error?: { code?: string } }
    | undefined;

  const status = error.response?.status ?? null;
  const message =
    body?.message ??
    (status ? `Request failed (${status})` : 'Network error. Is the backend running?');

  // The API puts `code` at the top level of the envelope.
  return new ApiError(message, status, body?.code ?? body?.error?.code ?? null);
}

/**
 * Resolves a backend asset path (`images/x.webp` or `/images/x.webp`)
 * into an absolute URL.
 */
export function resolveAssetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${activeOrigin}${path.startsWith('/') ? path : `/${path}`}`;
}
