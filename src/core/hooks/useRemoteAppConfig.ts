import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../api';

export interface RemoteAppConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  minSupportedVersion: string;
  latestVersion: string;
  playStoreUrl: string;
  updatedAt?: string;
}

export const APP_CONFIG_QUERY_KEY = ['app-config'] as const;

export function useRemoteAppConfig() {
  return useQuery<RemoteAppConfig>({
    queryKey: APP_CONFIG_QUERY_KEY,
    queryFn: () => apiGet<RemoteAppConfig>('/config/public'),
    staleTime: 30_000,
    refetchOnReconnect: true,
    retry: 1,
  });
}
