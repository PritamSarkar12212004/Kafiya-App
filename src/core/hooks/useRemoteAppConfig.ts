import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../api';

export interface RemoteAppConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  minSupportedVersion: string;
  latestVersion: string;
  playStoreUrl: string;
  /** Shows the one-tap reviewer card on the auth screen. */
  demoReviewerEnabled?: boolean;
  updatedAt?: string;
}

export const APP_CONFIG_QUERY_KEY = ['app-config'] as const;

/**
 * Public app config (maintenance mode, version gates).
 *
 * The API answers with an envelope `{ success, message, data }`, so the
 * payload has to be unwrapped here — reading `maintenanceMode` off the
 * envelope is why the maintenance overlay never appeared on a cold start.
 */
export function useRemoteAppConfig() {
  return useQuery<RemoteAppConfig>({
    queryKey: APP_CONFIG_QUERY_KEY,
    queryFn: async () => {
      const res = await apiGet<{ data: RemoteAppConfig }>('/config/public');
      return res.data;
    },
    staleTime: 30_000,
    refetchOnReconnect: true,
    refetchOnMount: 'always',
    retry: 2,
  });
}
