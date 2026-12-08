import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { getApiOrigin } from '../api';
import { useAuthStore } from '../store/authStore';
import { APP_CONFIG_QUERY_KEY, type RemoteAppConfig } from './useRemoteAppConfig';

/**
 * Maintains a real-time Socket.IO connection for authenticated users and
 * keeps remote app config (maintenance mode, version requirements) synced.
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient();
  const { accessToken, isAuthenticated } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        queryClient.invalidateQueries({ queryKey: APP_CONFIG_QUERY_KEY });
      }
    });
    return () => sub.remove();
  }, [queryClient]);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const origin = getApiOrigin();
    const socket = io(origin, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('app:config_updated', (payload: RemoteAppConfig) => {
      queryClient.setQueryData<RemoteAppConfig>(APP_CONFIG_QUERY_KEY, payload);
    });

    socket.on('catalog:updated', () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    });

    return () => {
      socket.off('app:config_updated');
      socket.off('catalog:updated');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, isAuthenticated, queryClient]);
}
