import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme } from '../context/ThemeProvider';
import type { TextPresets } from '../tokens/typography';
import type { Theme } from '../presets/theme';

export type TextVariant = keyof TextPresets;

export type TextTone =
  | 'text'
  | 'secondary'
  | 'tertiary'
  | 'inverse'
  | 'accent'
  | 'gold'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'
  | 'onPrimary'
  | 'onAccentSoft';

const toneColor = (theme: Theme, tone: TextTone): string => {
  const c = theme.colors;
  switch (tone) {
    case 'secondary':
      return c.textSecondary;
    case 'tertiary':
      return c.textTertiary;
    case 'inverse':
      return c.textInverse;
    case 'accent':
      return c.accentStrong;
    case 'gold':
      return c.accent;
    case 'danger':
      return c.danger;
    case 'success':
      return c.success;
    case 'warning':
      return c.warning;
    case 'info':
      return c.info;
    case 'onPrimary':
      return c.onPrimary;
    case 'onAccentSoft':
      return c.onAccentSoft;
    default:
      return c.text;
  }
};

export type AppTextProps = TextProps & {
  /** Type-scale preset from the theme. */
  variant?: TextVariant;
  /** Semantic color. */
  tone?: TextTone;
};

/**
 * Themed Text. Use it everywhere instead of raw <Text> so fonts and colors
 * always come from the single theme.
 */
export function AppText({ variant = 'body', tone = 'text', style, ...rest }: AppTextProps) {
  const { theme } = useTheme();
  return <Text {...rest} style={[theme.text[variant], { color: toneColor(theme, tone) }, style]} />;
}
