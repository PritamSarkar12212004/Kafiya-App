import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

const LEGACY_AUTH_STORAGE_KEY = '@kafiya/auth_session';
const KEYCHAIN_SERVICE = 'com.suyukt.kafiya.auth';
const KEYCHAIN_USER = 'kafiya_session';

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

type PersistedSession = {
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
};

let state: AuthSessionState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrated: false,
};

let mutationVersion = 0;

const listeners = new Set<() => void>();
const clearListeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

const isTestEnv =
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV === 'test';

async function saveSecureSession(payload: {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}): Promise<void> {
  const serialized = JSON.stringify(payload);
  try {
    await Keychain.setGenericPassword(KEYCHAIN_USER, serialized, {
      service: KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
    // Ensure no legacy plaintext copy remains.
    await AsyncStorage.removeItem(LEGACY_AUTH_STORAGE_KEY).catch(() => {});
  } catch {
    // Only allow plaintext AsyncStorage fallback in unit tests; in real app
    // builds keep the session in memory rather than downgrading to plaintext disk.
    if (isTestEnv) {
      await AsyncStorage.setItem(LEGACY_AUTH_STORAGE_KEY, serialized).catch(
        () => {},
      );
    }
  }
}

async function loadSecureSession(): Promise<PersistedSession | null> {
  try {
    const creds = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    if (creds && creds.password) {
      return JSON.parse(creds.password) as PersistedSession;
    }
  } catch {
    // Fall through to legacy migration check.
  }

  // One-time migration from legacy plaintext AsyncStorage into Keychain.
  try {
    const legacyRaw = await AsyncStorage.getItem(LEGACY_AUTH_STORAGE_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as PersistedSession;
      if (parsed.user && parsed.accessToken && parsed.refreshToken) {
        await saveSecureSession({
          user: parsed.user,
          accessToken: parsed.accessToken,
          refreshToken: parsed.refreshToken,
        });
      }
      return parsed;
    }
  } catch {
    // Corrupt storage should not crash startup.
  }

  return null;
}

export const authStore = {
  getSnapshot: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  onClearSession: (listener: () => void) => {
    clearListeners.add(listener);
    return () => {
      clearListeners.delete(listener);
    };
  },

  async hydrate() {
    if (state.isHydrated) return;
    const versionAtStart = mutationVersion;
    const parsed = await loadSecureSession();
    // Abort if setSession() or clearSession() ran while storage was loading.
    if (mutationVersion !== versionAtStart) return;

    if (parsed?.user && parsed.accessToken && parsed.refreshToken) {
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
    state = { ...state, isHydrated: true };
    emit();
  },

  setSession: (payload: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }) => {
    mutationVersion += 1;
    state = {
      user: payload.user,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      isAuthenticated: true,
      isHydrated: true,
    };
    emit();
    saveSecureSession(payload).catch(() => {});
  },

  clearSession: () => {
    mutationVersion += 1;
    state = {
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isHydrated: true,
    };
    emit();
    clearListeners.forEach((cb) => {
      try {
        cb();
      } catch {}
    });
    Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE }).catch(
      () => {},
    );
    AsyncStorage.removeItem(LEGACY_AUTH_STORAGE_KEY).catch(() => {});
  },
};

export function useAuthStore() {
  return useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);
}
