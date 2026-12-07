/**
 * @module core/theme
 *
 * Kafiya — Barrista Maison Premium Theme System.
 *
 * Single entry point for all design tokens, theme presets, hooks, context,
 * and themed UI primitives. Import from `@/core/theme` or `../core/theme`
 * rather than reaching into internal subfolders directly.
 */

/* Context & Theme Hooks */
export { ThemeProvider, useTheme, useAppTheme } from './context/ThemeProvider';
export type { ThemeContextValue, ThemeStorage } from './context/ThemeProvider';
export { makeStyles } from './hooks/makeStyles';

/* Theme Presets & Navigation Integration */
export { lightTheme, darkTheme, themes, getTheme, navigationTheme } from './presets/theme';
export type { Theme } from './presets/theme';

/* Themed UI Primitives */
export { AppText } from '../components/text';
export type { AppTextProps, TextTone, TextVariant } from '../components/text';
export { AppButton } from '../components/button';
export type { AppButtonProps, ButtonSize, ButtonVariant } from '../components/button';
export { ThemedStatusBar } from './components/ThemedStatusBar';

/* Design Tokens */
export { brand, lightColors, darkColors, palettes } from './tokens/palette';
export type { ThemeColors } from './tokens/palette';
export {
  spacing,
  radius,
  size,
  motion,
  gradients,
  lightShadow,
  darkShadow,
} from './tokens/tokens';
export { fonts, text } from './tokens/typography';
export type { TextPresets } from './tokens/typography';

/* Core Types */
export type {
  ThemeMode,
  ResolvedMode,
  AppNavigationTheme,
  ThemeBase,
} from './tokens/types';
