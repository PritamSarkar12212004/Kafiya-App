import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useTheme } from '../../theme/context/ThemeProvider';
import {
  buttonStyles,
  getButtonColors,
  getButtonSizeStyle,
  getButtonStateStyle,
} from './styles';
import type { AppButtonProps } from './types';

export const AppButton = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  ...pressableProps
}: AppButtonProps) => {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;
  const colors = getButtonColors(theme, variant);

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={isDisabled ? undefined : pressableProps.onPress}
      style={({ pressed }) => [
        buttonStyles.button,
        getButtonSizeStyle(theme, size),
        getButtonStateStyle(theme, variant, pressed, isDisabled, fullWidth),
        style,
      ]}
    >
      {loading && <ActivityIndicator size="small" color={colors.foreground} />}
      <Text
        style={[
          size === 'sm' ? theme.text.buttonSm : theme.text.button,
          buttonStyles.label,
          { color: colors.foreground },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
};

export default AppButton;
