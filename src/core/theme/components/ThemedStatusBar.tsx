import React from 'react';
import { StatusBar, type StatusBarProps } from 'react-native';
import { useTheme } from '../context/ThemeProvider';

export function ThemedStatusBar(props: StatusBarProps) {
  const { theme } = useTheme();
  return <StatusBar barStyle={theme.statusBarStyle} animated {...props} />;
}
