import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeProvider';
import type { Theme } from '../presets/theme';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Creates a memoized style hook bound to the active theme.
 * Styles are recomputed only when the resolved theme object changes.
 *
 * @example
 * const useStyles = makeStyles((t) => ({
 *   title: { ...t.text.h1, color: t.colors.text },
 *   card: { ...t.styles.card, marginTop: t.spacing.lg },
 * }));
 */
export function makeStyles<T extends NamedStyles<T>>(factory: (theme: Theme) => T) {
  return function useStyles(): T {
    const { theme } = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}
