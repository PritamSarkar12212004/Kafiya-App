import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { getApiOrigin, onApiOriginChange } from '../api';
import { useAuthStore } from '../store/authStore';
import { APP_CONFIG_QUERY_KEY, type RemoteAppConfig } from './useRemoteAppConfig';

/** Event names — must match `kafiya-backend/src/shared/services/socket/realtime.service.ts`. */
export const REALTIME_EVENTS = {
  appConfigUpdated: 'app:config_updated',
  catalogUpdated: 'catalog:updated',
  legalUpdated: 'legal:updated',
  roleChanged: 'user:role_changed',
} as const;

type CatalogUpdatedPayload = {
  scope?: 'recipes' | 'categories' | 'catalog' | 'locales' | 'all';
  action?: string;
  entityId?: string;
  at?: string;
};

/** Config re-check cadence while the live socket is down (exponential backoff). */
const CONFIG_POLL_BASE_MS = 15_000;
const CONFIG_POLL_MAX_MS = 120_000;

function isCatalogScope(scope: CatalogUpdatedPayload['scope'], target: string): boolean {
  return scope === target || scope === 'catalog' || scope === 'all' || !scope;
}

/** Serverless hosts like Vercel do not support persistent Socket.IO upgrades. */
function supportsSocketOrigin(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return !host.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

export function useRealtimeSync() {
  const queryClient = useQueryClient();
  const { accessToken, isHydrated } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);
  const tokenRef = useRef<string | null>(accessToken);
  /** Origin currently used by the REST layer — re-target the socket with it. */
  const [origin, setOrigin] = useState<string>(() => getApiOrigin());
  const [connected, setConnected] = useState(false);
  const [isForeground, setIsForeground] = useState(
    () => AppState.currentState === 'active',
  );

  tokenRef.current = accessToken;

  // The REST client may switch to the emulator fallback host mid-session.
  useEffect(() => onApiOriginChange(setOrigin), []);

  // Coming back from the background: reconnect and revalidate stale data.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const active = nextState === 'active';
      setIsForeground(active);
      if (!active) return;

      queryClient.invalidateQueries({ queryKey: APP_CONFIG_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });

      const socket = socketRef.current;
      if (socket && !socket.connected) {
        socket.connect();
      } else if (socket && tokenRef.current) {
        socket.emit('auth:refresh', tokenRef.current);
      }
    });

    return () => sub.remove();
  }, [queryClient]);

  // Re-identify on token rotation without tearing down the live socket.
  useEffect(() => {
    const socket = socketRef.current;
    if (socket && socket.connected && accessToken) {
      socket.emit('auth:refresh', accessToken);
    }
  }, [accessToken]);

  useEffect(() => {
    // Wait for the session to be read from storage, and skip Socket.IO when
    // targeting serverless deployments (prevents infinite 404 reconnect storms).
    if (!isHydrated || !supportsSocketOrigin(origin)) return;

    const socket = io(origin, {
      auth: tokenRef.current ? { token: tokenRef.current } : {},
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 8000,
      timeout: 12_000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      // Token may have rotated, and events may have been missed while offline.
      if (tokenRef.current) socket.emit('auth:refresh', tokenRef.current);
      queryClient.invalidateQueries({ queryKey: APP_CONFIG_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('connect_error', () => {
      setConnected(false);
      // Silent: the app keeps working over REST and the poll below covers it.
    });

    socket.on(REALTIME_EVENTS.appConfigUpdated, (payload: RemoteAppConfig) => {
      queryClient.setQueryData<RemoteAppConfig>(APP_CONFIG_QUERY_KEY, payload);
    });

    socket.on(REALTIME_EVENTS.catalogUpdated, (payload?: CatalogUpdatedPayload) => {
      const scope = payload?.scope;

      if (isCatalogScope(scope, 'recipes')) {
        queryClient.invalidateQueries({ queryKey: ['recipes'] });
      }
      if (isCatalogScope(scope, 'categories')) {
        queryClient.invalidateQueries({ queryKey: ['categories'] });
      }
      if (scope === 'locales' || scope === 'all') {
        queryClient.invalidateQueries({ queryKey: ['locales'] });
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['search'] });
    });

    socket.on(REALTIME_EVENTS.legalUpdated, () => {
      queryClient.invalidateQueries({ queryKey: ['legal'] });
    });

    socket.on(REALTIME_EVENTS.roleChanged, () => {
      // Role decides what the app may do — refetch the whole profile graph.
      queryClient.invalidateQueries();
    });

    return () => {
      socket.off();
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [origin, isHydrated, queryClient]);

  // Fallback while the socket is down (or serverless mode): poll config ONLY
  // while the app is in the foreground so backgrounded apps don't drain battery.
  useEffect(() => {
    if (connected || !isForeground) return undefined;

    let delay = CONFIG_POLL_BASE_MS;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      queryClient.invalidateQueries({ queryKey: APP_CONFIG_QUERY_KEY });
      delay = Math.min(delay * 2, CONFIG_POLL_MAX_MS);
      timer = setTimeout(tick, delay);
    };

    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [connected, isForeground, queryClient]);
}
