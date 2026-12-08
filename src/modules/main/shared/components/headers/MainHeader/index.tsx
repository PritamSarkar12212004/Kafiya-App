import React from 'react';
import { Pressable, View } from 'react-native';
import { Coffee, Moon, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, useTheme } from '../../../../../../core/theme';
import { useHeaderStyles } from './style';

export const MainHeader = () => {
  const { top } = useSafeAreaInsets();
  const { theme, isDark, toggleMode } = useTheme();
  const {
    actionCircle,
    brandCircle,
    container,
    subtitle,
    content,
    title,
    titleGroup,
  } = useHeaderStyles();

  return (
    <View style={[container, { paddingTop: top }]}>
      <View style={content}>
        <View style={brandCircle}>
          <Coffee size={18} color={theme.colors.accent} strokeWidth={2} />
        </View>
        <View style={titleGroup}>
          <AppText variant="title" tone="text" style={title}>
            Kafiya
          </AppText>
          <AppText variant="overline" tone="gold" style={subtitle}>
            BARISTA
          </AppText>
        </View>
        <Pressable
          onPress={toggleMode}
          accessibilityRole="button"
          accessibilityLabel="Toggle theme"
          style={({ pressed }) => [
            actionCircle,
            pressed && theme.styles.cardPressed,
          ]}
        >
          {isDark ? (
            <Sun size={18} color={theme.colors.accent} strokeWidth={2} />
          ) : (
            <Moon
              size={18}
              color={theme.colors.textSecondary}
              strokeWidth={2}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default MainHeader;
