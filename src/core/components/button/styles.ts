import { StyleSheet, type ViewStyle } from 'react-native';
import type { Theme } from '../../theme/presets/theme';
import type { ButtonSize, ButtonVariant } from './types';

export const getButtonColors = (theme: Theme, variant: ButtonVariant) => {
  switch (variant) {
    case 'secondary':
      return {
        background: theme.colors.surfaceMuted,
        pressed: theme.colors.surfaceSunken,
        foreground: theme.colors.text,
        border: 'transparent',
      };
    case 'outline':
      return {
        background: 'transparent',
        pressed: theme.colors.surfaceMuted,
        foreground: theme.colors.text,
        border: theme.colors.borderStrong,
      };
    case 'ghost':
      return {
        background: 'transparent',
        pressed: theme.colors.surfaceMuted,
        foreground: theme.colors.text,
        border: 'transparent',
      };
    default:
      return {
        background: theme.colors.primary,
        pressed: theme.colors.primaryPressed,
        foreground: theme.colors.onPrimary,
        border: 'transparent',
      };
  }
};

export const getButtonSizeStyle = (theme: Theme, size: ButtonSize): ViewStyle => ({
  minHeight: {
    sm: theme.size.touch,
    md: theme.size.control,
    lg: theme.size.controlLg,
  }[size],
  borderRadius: theme.radius.md,
});

export const getButtonStateStyle = (
  theme: Theme,
  variant: ButtonVariant,
  pressed: boolean,
  disabled: boolean,
  fullWidth: boolean,
): ViewStyle => {
  const colors = getButtonColors(theme, variant);

  return {
    backgroundColor: pressed && !disabled ? colors.pressed : colors.background,
    borderColor: colors.border,
    opacity: disabled ? 0.55 : 1,
    width: fullWidth ? '100%' : undefined,
  };
};

export const buttonStyles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  label: {
    textAlign: 'center',
  },
});
