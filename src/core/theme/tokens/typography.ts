/**
 * Barrista — typography.
 * Poppins ships with the kit (assets/fonts). Weight comes from the family
 * itself, not fontWeight (safer on Android with bundled fonts).
 *
 * Optional upgrade: drop PlayfairDisplay-SemiBold.ttf into assets/fonts and
 * change `display` below to 'PlayfairDisplay-SemiBold' / 'playfair_display_semibold'.
 * Every heading then becomes a luxury serif — no other code changes.
 */
import { Platform, type TextStyle } from 'react-native';

const family = (ios: string, android: string): string =>
  Platform.select({ ios, android, default: ios }) as string;

export const fonts = {
  regular: family('Poppins-Regular', 'poppins_regular'),
  medium: family('Poppins-Medium', 'poppins_medium'),
  semibold: family('Poppins-SemiBold', 'poppins_semibold'),
  bold: family('Poppins-Bold', 'poppins_bold'),
  /** Heading face. Swap this one line for a serif display font. */
  display: family('Poppins-SemiBold', 'poppins_semibold'),
  mono: family('Menlo', 'monospace'),
} as const;

const preset = (
  fontSize: number,
  lineHeight: number,
  fontFamily: string,
  letterSpacing = 0,
  transform?: TextStyle['textTransform'],
): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
  ...(transform ? { textTransform: transform } : null),
});

export const text = {
  /** Hero / cover title. */
  displayXl: preset(40, 46, fonts.display, -1.2),
  display: preset(34, 40, fonts.display, -0.9),
  /** Screen title. */
  h1: preset(28, 34, fonts.display, -0.6),
  h2: preset(23, 29, fonts.display, -0.4),
  /** Card / section title. */
  h3: preset(19, 25, fonts.display, -0.2),
  title: preset(17, 23, fonts.semibold, -0.1),
  bodyLg: preset(16, 24, fonts.regular, 0.1),
  body: preset(15, 22, fonts.regular, 0.15),
  bodyMedium: preset(15, 22, fonts.medium, 0.15),
  bodySm: preset(14, 21, fonts.regular, 0.15),
  label: preset(13, 18, fonts.medium, 0.2),
  labelStrong: preset(13, 18, fonts.semibold, 0.2),
  caption: preset(12, 16, fonts.medium, 0.3),
  /** Tiny uppercase marker above titles. */
  overline: preset(11, 14, fonts.semibold, 1.5, 'uppercase'),
  button: preset(15, 20, fonts.semibold, 0.3),
  buttonSm: preset(13, 18, fonts.semibold, 0.3),
  mono: preset(13, 20, fonts.mono, 0.2),
} as const;

export type TextPresets = typeof text;
