/**
 * @module core/theme/presets/theme
 *
 * Assembled light and dark theme objects combining semantic palettes,
 * design tokens, typography presets, component style recipes, and
 * React Navigation theme configuration.
 */
import { palettes } from '../tokens/palette';
import { createStyles, type AppStyles } from './styles';
import {
  darkShadow,
  gradients,
  lightShadow,
  motion,
  radius,
  size,
  spacing,
} from '../tokens/tokens';
import { fonts, text } from '../tokens/typography';
import type { AppNavigationTheme, ResolvedMode, ThemeBase } from '../tokens/types';

export type Theme = ThemeBase & {
  styles: AppStyles;
  navigation: AppNavigationTheme;
};

export function navigationTheme(t: {
  colors: ThemeBase['colors'];
  isDark: boolean;
  font: ThemeBase['font'];
}): AppNavigationTheme {
  return {
    dark: t.isDark,
    colors: {
      primary: t.colors.accent,
      background: t.colors.background,
      card: t.colors.surface,
      text: t.colors.text,
      border: t.colors.border,
      notification: t.colors.danger,
    },
    fonts: {
      regular: { fontFamily: t.font.regular, fontWeight: '400' },
      medium: { fontFamily: t.font.medium, fontWeight: '500' },
      bold: { fontFamily: t.font.semibold, fontWeight: '600' },
      heavy: { fontFamily: t.font.bold, fontWeight: '700' },
    },
  };
}

function createTheme(mode: ResolvedMode): Theme {
  const isDark = mode === 'dark';
  const base: ThemeBase = {
    mode,
    isDark,
    colors: palettes[mode],
    spacing,
    radius,
    size,
    font: fonts,
    text,
    shadow: isDark ? darkShadow : lightShadow,
    gradient: gradients,
    motion,
    statusBarStyle: isDark ? 'light-content' : 'dark-content',
  };

  return {
    ...base,
    styles: createStyles(base),
    navigation: navigationTheme(base),
  };
}

export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');
export const themes = { light: lightTheme, dark: darkTheme } as const;

export function getTheme(mode: ResolvedMode): Theme {
  return themes[mode];
}
