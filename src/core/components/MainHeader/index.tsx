import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../navigation/RootNavigation';
import { AppText, useTheme } from '../../theme';
import { useHeaderStyles } from './style';

export const MainHeader = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const {
    actionCircle,
    brandCircle,
    brandText,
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
          <AppText variant="caption" tone="accent" style={brandText}>
            KA
          </AppText>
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
          onPress={() => navigation.navigate('Profile')}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          style={({ pressed }) => [
            actionCircle,
            pressed && theme.styles.cardPressed,
          ]}>
          <User size={18} color={theme.colors.accent} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
};

export default MainHeader;
