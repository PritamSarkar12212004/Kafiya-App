/**
 * Barrista — layout, shape, elevation, motion tokens.
 * One source of truth for spacing / radius / control heights / shadows.
 */
import { StyleSheet, type ViewStyle } from 'react-native';

/** 4pt rhythm with a few half-steps for tight UI. */
export const spacing = {
  none: 0,
  '2xs': 2,
  xs: 4,
  sm: 8,
  '2sm': 10,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
  '7xl': 80,
} as const;

export const radius = {
  none: 0,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  '2xl': 32,
  pill: 999,
} as const;

export const size = {
  hairline: StyleSheet.hairlineWidth,
  border: 1,
  borderThick: 2,
  /** Minimum touch target. */
  touch: 44,
  controlSm: 40,
  control: 48,
  controlLg: 56,
  input: 52,
  iconSm: 18,
  icon: 22,
  iconLg: 28,
  avatar: 44,
  header: 56,
  tabBar: 64,
  contentMax: 720,
  badgeDot: 6,
  barHeight: 6,
} as const;

export const motion = {
  duration: {
    instant: 100,
    fast: 160,
    base: 240,
    slow: 360,
    hero: 520,
  },
  /** Stagger step for list entrances. */
  stagger: 40,
  spring: {
    soft: { damping: 20, stiffness: 180, mass: 0.9 },
    snappy: { damping: 16, stiffness: 260, mass: 0.8 },
  },
  /** Cubic-bezier equivalents for Animated's Easing.bezier. */
  curve: {
    standard: [0.2, 0, 0, 1] as const,
    decelerate: [0.05, 0.7, 0.1, 1] as const,
    accelerate: [0.3, 0, 0.8, 0.15] as const,
  },
} as const;

/** Ready-to-use linear gradient stops (react-native-linear-gradient). */
export const gradients = {
  /** Signature champagne metal — CTAs, PRO badge, ornaments. */
  gold: ['#F3DCAB', '#D9B268', '#A97E33'] as string[],
  goldSoft: ['#FBF3DF', '#F2E2BF'] as string[],
  /** Deep espresso — hero headers, premium cards. */
  espresso: ['#3A2C20', '#241C15', '#120E0A'] as string[],
  /** Fade behind hero text over artwork. */
  heroScrim: ['rgba(13, 11, 9, 0)', 'rgba(13, 11, 9, 0.72)'] as string[],
  /** Hairline sheen used on raised cards. */
  sheen: ['rgba(255, 255, 255, 0.14)', 'rgba(255, 255, 255, 0)'] as string[],
} as const;

const shadowFor = (
  color: string,
  y: number,
  blur: number,
  opacity: number,
  elevation: number,
): ViewStyle => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: y },
  shadowOpacity: opacity,
  shadowRadius: blur,
  elevation,
});

/** Layered, warm shadows — never pure black in light mode. */
export const lightShadow = {
  none: {} as ViewStyle,
  xs: shadowFor('#241C15', 1, 2, 0.05, 1),
  sm: shadowFor('#241C15', 2, 6, 0.06, 2),
  md: shadowFor('#241C15', 10, 18, 0.1, 6),
  lg: shadowFor('#241C15', 18, 30, 0.14, 12),
  gold: shadowFor('#A97E33', 8, 18, 0.28, 4),
} as const;

export const darkShadow = {
  none: {} as ViewStyle,
  xs: shadowFor('#000000', 1, 2, 0.4, 1),
  sm: shadowFor('#000000', 2, 6, 0.45, 2),
  md: shadowFor('#000000', 10, 20, 0.5, 6),
  lg: shadowFor('#000000', 18, 34, 0.6, 12),
  gold: shadowFor('#C69A45', 8, 20, 0.35, 4),
} as const;


export type Spacing = typeof spacing;
export type Radius = typeof radius;
export type Sizes = typeof size;
export type Motion = typeof motion;
export type Gradients = typeof gradients;
export type Shadows = typeof lightShadow;
