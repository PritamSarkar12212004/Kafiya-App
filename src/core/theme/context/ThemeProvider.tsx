import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  LayoutAnimation,
  Platform,
  StyleSheet,
  UIManager,
  useColorScheme,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { darkTheme, lightTheme, type Theme } from '../presets/theme';
import type { ResolvedMode, ThemeMode } from '../tokens/types';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export type ThemeStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
};

export type ThemeOrigin =
  | { x: number; y: number }
  | { silent: true }
  | GestureResponderEvent
  | undefined;

export type ThemeContextValue = {
  theme: Theme;
  /** What the user picked: light | dark | system. */
  mode: ThemeMode;
  /** What is actually rendered: light | dark. */
  resolvedMode: ResolvedMode;
  isDark: boolean;
  setMode: (mode: ThemeMode, origin?: ThemeOrigin) => void;
  /** Flip between light and dark (leaves 'system' behind). */
  toggleMode: (origin?: ThemeOrigin) => void;
};

type WaveState = {
  x: number;
  y: number;
  radius: number;
  tint: string;
  ring: string;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const DEFAULT_STORAGE_KEY = 'barrista.theme.mode';
const VALID: ThemeMode[] = ['light', 'dark', 'system'];

function extractOrigin(origin?: ThemeOrigin): { x: number; y: number } {
  const { width, height } = Dimensions.get('window');
  if (!origin) return { x: width * 0.85, y: height * 0.12 };
  if ('nativeEvent' in origin && origin.nativeEvent) {
    const { pageX, pageY } = origin.nativeEvent;
    if (typeof pageX === 'number' && typeof pageY === 'number') {
      return { x: pageX, y: pageY };
    }
  }
  if ('x' in origin && 'y' in origin) {
    return { x: origin.x, y: origin.y };
  }
  return { x: width * 0.85, y: height * 0.12 };
}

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

  // Translucent circular sweep wave + subtle content morph (never blanks the page)
  const [wave, setWave] = useState<WaveState | null>(null);
  const waveScale = useRef(new Animated.Value(0.05)).current;
  const waveOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;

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
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [storage, storageKey]);

  const resolvedMode: ResolvedMode =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const setMode = useCallback(
    (next: ThemeMode, origin?: ThemeOrigin) => {
      const nextResolved: ResolvedMode =
        next === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : next;

      storage?.setItem(storageKey, next).catch(() => {});

      const isSilent =
        Boolean(origin) &&
        typeof origin === 'object' &&
        'silent' in origin &&
        origin.silent === true;

      if (nextResolved === resolvedMode || isSilent) {
        setModeState(next);
        return;
      }

      const { width, height } = Dimensions.get('window');
      const { x, y } = extractOrigin(origin);
      const radius = Math.ceil(
        Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 24,
      );

      // Keep every component visible while smoothly transitioning layout & colors.
      LayoutAnimation.configureNext({
        duration: 260,
        update: {
          type: LayoutAnimation.Types.easeInEaseOut,
          property: LayoutAnimation.Properties.opacity,
        },
      });
      setModeState(next);

      waveScale.stopAnimation();
      waveOpacity.stopAnimation();
      contentOpacity.stopAnimation();

      waveScale.setValue(0.04);
      waveOpacity.setValue(0.32);
      contentOpacity.setValue(0.86);

      setWave({
        x,
        y,
        radius,
        tint:
          nextResolved === 'dark'
            ? 'rgba(20, 16, 12, 0.28)'
            : 'rgba(250, 246, 240, 0.34)',
        ring:
          nextResolved === 'dark'
            ? 'rgba(216, 175, 102, 0.55)'
            : 'rgba(184, 134, 48, 0.5)',
      });

      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(waveScale, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(waveOpacity, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setWave(null);
      });
    },
    [
      contentOpacity,
      resolvedMode,
      storage,
      storageKey,
      systemScheme,
      waveOpacity,
      waveScale,
    ],
  );

  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme;

  const toggleMode = useCallback(
    (origin?: ThemeOrigin) => {
      setMode(resolvedMode === 'dark' ? 'light' : 'dark', origin);
    },
    [resolvedMode, setMode],
  );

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

  return (
    <ThemeContext.Provider value={value}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Animated.View style={[styles.container, { opacity: contentOpacity }]}>
          {children}
        </Animated.View>
        {wave ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Animated.View
              style={[
                styles.waveCircle,
                {
                  width: wave.radius * 2,
                  height: wave.radius * 2,
                  borderRadius: wave.radius,
                  left: wave.x - wave.radius,
                  top: wave.y - wave.radius,
                  backgroundColor: wave.tint,
                  borderColor: wave.ring,
                  opacity: waveOpacity,
                  transform: [{ scale: waveScale }],
                },
              ]}
            />
          </View>
        ) : null}
      </View>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  waveCircle: {
    position: 'absolute',
    borderWidth: 2,
  },
});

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
