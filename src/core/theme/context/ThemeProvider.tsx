import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from '../presets/theme';
import type { ResolvedMode, ThemeMode } from '../tokens/types';

/**
 * Plug any storage here — AsyncStorage, MMKV, or your own:
 *
 *   import AsyncStorage from '@react-native-async-storage/async-storage';
 *   <ThemeProvider storage={AsyncStorage}>
 *
 * Without storage the chosen mode simply lasts for the session.
 */
export type ThemeStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
};

export type ThemeContextValue = {
  theme: Theme;
  /** What the user picked: light | dark | system. */
  mode: ThemeMode;
  /** What is actually rendered: light | dark. */
  resolvedMode: ResolvedMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  /** Flip between light and dark (leaves 'system' behind). */
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const DEFAULT_STORAGE_KEY = 'barrista.theme.mode';
const VALID: ThemeMode[] = ['light', 'dark', 'system'];

type ThemeProviderProps = {
  children: React.ReactNode;
  initialMode?: ThemeMode;
  storage?: ThemeStorage;
  storageKey?: string;
};

export function ThemeProvider({
  children,
  initialMode = 'system',
  storage,
  storageKey = DEFAULT_STORAGE_KEY,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(initialMode);

  // Restore the saved preference once.
  useEffect(() => {
    if (!storage) return;
    let alive = true;
    storage
      .getItem(storageKey)
      .then((saved) => {
        if (alive && saved && VALID.includes(saved as ThemeMode)) {
          setModeState(saved as ThemeMode);
        }
      })
      .catch(() => {
        // A broken storage should never break the UI.
      });
    return () => {
      alive = false;
    };
  }, [storage, storageKey]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      storage?.setItem(storageKey, next).catch(() => {});
    },
    [storage, storageKey],
  );

  const resolvedMode: ResolvedMode =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme;

  const toggleMode = useCallback(() => {
    setMode(resolvedMode === 'dark' ? 'light' : 'dark');
  }, [resolvedMode, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
      resolvedMode,
      isDark: resolvedMode === 'dark',
      setMode,
      toggleMode,
    }),
    [theme, mode, resolvedMode, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme() must be used inside <ThemeProvider>.');
  }
  return ctx;
}

/** Shorthand when you only need the theme object. */
export function useAppTheme(): Theme {
  return useTheme().theme;
}
