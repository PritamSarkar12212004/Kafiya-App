import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCALE_STORAGE_KEY = '@kafiya/locale';

export type LocaleOption = {
  code: string;
  label: string;
  nativeLabel: string;
  default?: boolean;
};

let currentLocale = 'en';
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

/**
 * Persists only the user's selected locale code.
 * The supported language catalog and translations are served dynamically by the backend.
 */
export const localeStore = {
  getSnapshot: () => currentLocale,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  async hydrate() {
    try {
      const saved = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && saved.trim()) {
        currentLocale = saved.trim();
        emit();
      }
    } catch {
      // Ignore storage failures.
    }
  },

  setLocale(next: string) {
    const clean = next.trim();
    if (!clean || clean === currentLocale) return;
    currentLocale = clean;
    emit();
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, clean).catch(() => {});
  },
};

export function useLocale(): string {
  return useSyncExternalStore(localeStore.subscribe, localeStore.getSnapshot);
}
