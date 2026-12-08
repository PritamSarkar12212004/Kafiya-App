import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STORAGE_KEY = '@kafiya/auth_session';

export type AuthUser = {
  id: string;
  phone?: string;
  name: string;
  email: string;
  avatar?: string;
  authProvider?: string;
  role: string;
  isActive: boolean;
};

export type AuthSessionState = {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
};

let state: AuthSessionState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrated: false,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export const authStore = {
  getSnapshot: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  async hydrate() {
    if (state.isHydrated) return;
    try {
      const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          user?: AuthUser;
          accessToken?: string;
          refreshToken?: string;
        };
        if (parsed.user && parsed.accessToken && parsed.refreshToken) {
          state = {
            user: parsed.user,
            accessToken: parsed.accessToken,
            refreshToken: parsed.refreshToken,
            isAuthenticated: true,
            isHydrated: true,
          };
          emit();
          return;
        }
      }
    } catch {
      // Corrupt storage should not crash startup.
    }
    state = { ...state, isHydrated: true };
    emit();
  },

  setSession: (payload: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }) => {
    state = {
      user: payload.user,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      isAuthenticated: true,
      isHydrated: true,
    };
    emit();
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload)).catch(
      () => {},
    );
  },

  clearSession: () => {
    state = {
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isHydrated: true,
    };
    emit();
    AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
  },
};

export function useAuthStore() {
  return useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);
}
