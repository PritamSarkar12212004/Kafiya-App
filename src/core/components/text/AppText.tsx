import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../theme/context/ThemeProvider';
import type { AppTextProps } from './types';
import { getTextToneColor } from './utils';

export function AppText({
  variant = 'body',
  tone = 'text',
  style,
  ...rest
}: AppTextProps) {
  const { theme } = useTheme();
  return (
    <Text
      {...rest}
      style={[theme.text[variant], { color: getTextToneColor(theme, tone) }, style]}
    />
  );
}
