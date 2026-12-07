/**
 * Barrista — "Maison" premium palette
 * ------------------------------------
 * Espresso ink + champagne gold + warm ivory.
 * Every color below is a semantic token: screens never hardcode a hex value.
 */

/** Raw brand ramp — use these only to build new semantic tokens. */
export const brand = {
  espresso: {
    950: '#0D0B09',
    900: '#14100C',
    800: '#1C1611',
    700: '#241C15',
    600: '#3B2D20',
    500: '#5A4735',
    400: '#7C6751',
  },
  gold: {
    100: '#FBF3DF',
    200: '#F7EAD0',
    300: '#EBCB90',
    400: '#D9B268',
    500: '#C69A45',
    600: '#A97E33',
    700: '#8A6524',
    800: '#6A4C15',
  },
  ivory: {
    50: '#FFFEFB',
    100: '#FBF7F0',
    200: '#F7F2E9',
    300: '#F0E8DA',
    400: '#E6DAC7',
  },
} as const;

export type ThemeColors = {
  /** Screen background. */
  background: string;
  /** Default card / sheet surface. */
  surface: string;
  /** Raised surface (modal, floating card, active nav pill). */
  surfaceRaised: string;
  /** Inset surface (inputs, stat tiles, track backgrounds, chips). */
  surfaceSunken: string;
  /** Softer inset for grouped rows. */
  surfaceMuted: string;
  /** Translucent header / tab bar fill. */
  surfaceGlass: string;

  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  border: string;
  borderStrong: string;

  /** High-contrast action surface (primary button, active tab, step number). */
  primary: string;
  primaryPressed: string;
  onPrimary: string;

  /** Champagne gold — decoration, focus, highlights, premium accents. */
  accent: string;
  accentStrong: string;
  accentSoft: string;
  onAccent: string;
  onAccentSoft: string;

  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;

  focusRing: string;
  overlay: string;
  skeleton: string;
  shadow: string;
};

export const lightColors: ThemeColors = {
  background: '#F7F2E9',
  surface: '#FFFEFB',
  surfaceRaised: '#FFFFFF',
  surfaceSunken: '#F0E8DA',
  surfaceMuted: '#F4EEE3',
  surfaceGlass: 'rgba(255, 254, 251, 0.92)',

  text: '#1C1611',
  textSecondary: '#6C5E4F',
  textTertiary: '#9B8B79',
  textInverse: '#FBF5EA',

  border: '#E6DAC7',
  borderStrong: '#D3C2A9',

  primary: '#241C15',
  primaryPressed: '#3B2D20',
  onPrimary: '#FBF5EA',

  accent: '#A97E33',
  accentStrong: '#8A6524',
  accentSoft: '#F7EAD0',
  onAccent: '#1B140C',
  onAccentSoft: '#6A4C15',

  success: '#2F7A58',
  successSoft: '#E3F1E9',
  warning: '#A9741F',
  warningSoft: '#FBF0D9',
  danger: '#B23A36',
  dangerSoft: '#FBE7E5',
  info: '#3E6B8A',
  infoSoft: '#E7F0F6',

  focusRing: 'rgba(169, 126, 51, 0.35)',
  overlay: 'rgba(23, 17, 12, 0.48)',
  skeleton: '#EDE6D9',
  shadow: '#241C15',
};

export const darkColors: ThemeColors = {
  background: '#0D0B09',
  surface: '#15110E',
  surfaceRaised: '#1C1713',
  surfaceSunken: '#100D0A',
  surfaceMuted: '#1F1914',
  surfaceGlass: 'rgba(21, 17, 14, 0.92)',

  text: '#F6EFE4',
  textSecondary: '#B9AA97',
  textTertiary: '#86786A',
  textInverse: '#14100C',

  border: '#2B221A',
  borderStrong: '#403428',

  primary: '#F2E4C8',
  primaryPressed: '#E3D2B1',
  onPrimary: '#1A130C',

  accent: '#D8AF66',
  accentStrong: '#EBCB90',
  accentSoft: '#2B2114',
  onAccent: '#1A130C',
  onAccentSoft: '#EDD6A6',

  success: '#63BE95',
  successSoft: '#12271F',
  warning: '#E3B25C',
  warningSoft: '#2A2113',
  danger: '#EE857E',
  dangerSoft: '#2E1615',
  info: '#7FB8DB',
  infoSoft: '#12222C',

  focusRing: 'rgba(216, 175, 102, 0.42)',
  overlay: 'rgba(0, 0, 0, 0.62)',
  skeleton: '#211A14',
  shadow: '#000000',
};

export const palettes = { light: lightColors, dark: darkColors } as const;
