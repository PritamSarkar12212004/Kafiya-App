import React from 'react';
import { Pressable, View } from 'react-native';
import { Coffee, Moon, Sun } from 'lucide-react-native';
import { AppText, useTheme } from '../../../core/theme';
import { useAuthStyles } from '../styles/authStyles';

/**
 * Minimal brand header with a subtle Light/Dark mode toggle pill.
 */
export function AuthHeader() {
  const { theme, isDark, toggleMode } = useTheme();
  const s = useAuthStyles();

  return (
    <View style={s.headerRow}>
      <View style={s.brandMark}>
        <Coffee size={16} color={theme.colors.accent} strokeWidth={2.2} />
        <AppText variant="overline" tone="text" style={s.brandName}>
          KAFIYA
        </AppText>
      </View>

      <Pressable
        onPress={(event) => toggleMode(event)}
        accessibilityRole="button"
        accessibilityLabel="Toggle color theme"
        style={({ pressed }) => [s.modeToggle, pressed && theme.styles.cardPressed]}>
        {isDark ? (
          <Sun size={14} color={theme.colors.accent} strokeWidth={2} />
        ) : (
          <Moon size={14} color={theme.colors.textSecondary} strokeWidth={2} />
        )}
        <AppText variant="caption" tone="secondary">
          {isDark ? 'Light' : 'Dark'}
        </AppText>
      </Pressable>
    </View>
  );
}
