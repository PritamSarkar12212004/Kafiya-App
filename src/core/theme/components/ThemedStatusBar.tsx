import React from 'react';
import { StatusBar, type StatusBarProps } from 'react-native';
import { useTheme } from '../context/ThemeProvider';

/**
 * Renders a React Native `StatusBar` whose `barStyle` automatically tracks
 * the active theme (`dark-content` in light mode, `light-content` in dark mode).
 */
export function ThemedStatusBar(props: StatusBarProps) {
  const { theme } = useTheme();
  return <StatusBar barStyle={theme.statusBarStyle} {...props} />;
}
