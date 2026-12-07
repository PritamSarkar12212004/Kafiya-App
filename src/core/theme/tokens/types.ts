import type { StatusBarStyle } from 'react-native';
import type { ThemeColors } from './palette';
import type { gradients, lightShadow, motion, radius, size, spacing } from './tokens';
import type { fonts, text } from './typography';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedMode = 'light' | 'dark';

export type ThemeBase = {
  mode: ResolvedMode;
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  size: typeof size;
  font: typeof fonts;
  text: typeof text;
  shadow: typeof lightShadow;
  gradient: typeof gradients;
  motion: typeof motion;
  statusBarStyle: StatusBarStyle;
};

/** Structural shape of a React Navigation theme (no dependency on the lib). */
export type AppNavigationTheme = {
  dark: boolean;
  colors: {
    primary: string;
    background: string;
    card: string;
    text: string;
    border: string;
    notification: string;
  };
  fonts: {
    regular: { fontFamily: string; fontWeight: '400' | '500' | '600' | '700' };
    medium: { fontFamily: string; fontWeight: '400' | '500' | '600' | '700' };
    bold: { fontFamily: string; fontWeight: '400' | '500' | '600' | '700' };
    heavy: { fontFamily: string; fontWeight: '400' | '500' | '600' | '700' };
  };
};
