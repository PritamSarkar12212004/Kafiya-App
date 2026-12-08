import type { AxiosRequestConfig } from 'axios';
import { apiClient } from './client';

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

/** Drops empty params so the backend never receives `?q=&page=1`. */
function cleanParams(params?: QueryParams): Record<string, unknown> | undefined {
  if (!params) return undefined;
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && String(value).trim() !== '',
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export async function apiGet<TResponse>(
  url: string,
  params?: QueryParams,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const { data } = await apiClient.get<TResponse>(url, {
    ...config,
    params: cleanParams(params),
  });
  return data;
}

export async function apiPost<TResponse, TBody = unknown>(
  url: string,
  body?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const { data } = await apiClient.post<TResponse>(url, body, config);
  return data;
}

export async function apiPatch<TResponse, TBody = unknown>(
  url: string,
  body?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const { data } = await apiClient.patch<TResponse>(url, body, config);
  return data;
}

export async function apiDelete<TResponse>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const { data } = await apiClient.delete<TResponse>(url, config);
  return data;
}
