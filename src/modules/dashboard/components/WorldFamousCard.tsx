import React, { memo, useMemo } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { ArrowUpRight, Coffee } from 'lucide-react-native';
import { SkeletonImage } from '../../../core/components';
import { AppText, useTheme } from '../../../core/theme';
import type { WorldFamousCoffee } from '../../catalog/types';
import { useDashboardStyles } from '../styles/dashboard.styles';

const SHADE_BG: Record<WorldFamousCoffee['accentShade'], string> = {
  espresso: '#1E1610',
  roast: '#271C14',
  amber: '#2D2014',
  cocoa: '#231A15',
};

type WorldFamousCardProps = {
  item: WorldFamousCoffee;
  index: number;
  scrollX: Animated.Value;
  snapInterval: number;
  onPress: (item: WorldFamousCoffee) => void;
};

/**
 * Luxury dark-espresso poster card with 60fps native-driver swipe interpolation
 * (scale, lift, and focus opacity) for the Iconic 10 horizontal carousel.
 */
export const WorldFamousCard = memo(function WorldFamousCardItem({
  item,
  index,
  scrollX,
  snapInterval,
  onPress,
}: WorldFamousCardProps) {
  const { theme } = useTheme();
  const s = useDashboardStyles();

  const animatedStyle = useMemo(() => {
    const inputRange = [
      (index - 1) * snapInterval,
      index * snapInterval,
      (index + 1) * snapInterval,
    ];

    return {
      transform: [
        {
          scale: scrollX.interpolate({
            inputRange,
            outputRange: [0.95, 1, 0.95],
            extrapolate: 'clamp',
          }),
        },
        {
          translateY: scrollX.interpolate({
            inputRange,
            outputRange: [4, 0, 4],
            extrapolate: 'clamp',
          }),
        },
      ],
    };
  }, [index, scrollX, snapInterval]);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={() => onPress(item)}
        accessibilityRole="button"
        style={({ pressed }) => [
          s.famousCard,
          { backgroundColor: SHADE_BG[item.accentShade] },
          pressed && theme.styles.cardPressed,
        ]}>
        <View style={s.famousTopRow}>
          <AppText variant="h1" style={s.rankText}>
            {item.rank}
          </AppText>
          <View style={s.originBadge}>
            <AppText variant="overline" style={s.originText}>
              {item.origin}
            </AppText>
          </View>
        </View>

        <View style={s.medallionWrap}>
          <View style={s.medallionOuter}>
            <View style={s.medallionInner}>
              <SkeletonImage
                uri={item.imageUri}
                style={s.medallionImage}
                containerStyle={s.medallionImage}
                borderRadius={42}
                fallback={
                  <Coffee size={26} color="#EBCB90" strokeWidth={1.8} />
                }
              />
            </View>
          </View>
        </View>

        <View style={s.famousFooter}>
          <AppText variant="h3" numberOfLines={1} style={s.famousTitle}>
            {item.name}
          </AppText>
          <AppText variant="caption" numberOfLines={1} style={s.famousNote}>
            {item.tastingNote}
          </AppText>

          <View style={s.famousBottomBar}>
            <AppText variant="caption" style={s.specText}>
              {item.dose} · {item.temp} · {item.time}
            </AppText>
            <View style={s.goCircle}>
              <ArrowUpRight size={15} color="#1A130C" strokeWidth={2.4} />
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
});
