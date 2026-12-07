import React, { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppText, useTheme, type TextTone } from '../theme';

export type AppButtonVariant = 'primary' | 'gold' | 'secondary' | 'ghost';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export type AppButtonProps = Omit<PressableProps, 'style'> & {
  title: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Reusable themed button backed by `theme.styles` button recipes.
 */
export function AppButton({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  style,
  ...rest
}: AppButtonProps) {
  const { theme } = useTheme();
  const ts = theme.styles;
  const isDisabled = disabled || loading;

  const variantStyle =
    variant === 'gold'
      ? ts.buttonGold
      : variant === 'secondary'
      ? ts.buttonSecondary
      : variant === 'ghost'
      ? ts.buttonGhost
      : ts.buttonPrimary;

  const sizeStyle =
    size === 'sm' ? ts.buttonSm : size === 'lg' ? ts.buttonLg : ts.buttonMd;

  const textTone: TextTone =
    variant === 'secondary' ? 'text' : variant === 'ghost' ? 'accent' : 'onPrimary';

  const spinnerColor =
    textTone === 'onPrimary' ? theme.colors.onPrimary : theme.colors.accent;

  return (
    <Pressable
      {...rest}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        ts.button,
        variantStyle,
        sizeStyle,
        isDisabled && ts.buttonDisabled,
        pressed && !isDisabled && (variant === 'primary' ? ts.buttonPrimaryPressed : ts.cardPressed),
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {leftIcon}
          <AppText variant="button" tone={textTone}>
            {title}
          </AppText>
        </>
      )}
    </Pressable>
  );
}
