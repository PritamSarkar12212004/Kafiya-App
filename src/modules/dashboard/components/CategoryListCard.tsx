import React, { memo } from 'react';
import { Pressable, View } from 'react-native';
import {
  ChevronRight,
  Coffee,
  Compass,
  Droplets,
  Flame,
  Snowflake,
  Sparkles,
} from 'lucide-react-native';
import { SkeletonImage } from '../../../core/components';
import { AppText, useTheme } from '../../../core/theme';
import type { CoffeeCategoryItem } from '../../catalog/types';
import { useDashboardStyles } from '../styles/dashboard.styles';

type CategoryListCardProps = {
  item: CoffeeCategoryItem;
  onPress: (item: CoffeeCategoryItem) => void;
};

function CollectionIcon({
  name,
  color,
}: {
  name: CoffeeCategoryItem['icon'];
  color: string;
}) {
  const props = { size: 22, color, strokeWidth: 1.9 };
  switch (name) {
    case 'flame':
      return <Flame {...props} />;
    case 'snowflake':
      return <Snowflake {...props} />;
    case 'droplets':
      return <Droplets {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    default:
      return <Coffee {...props} />;
  }
}

/**
 * Full-width editorial category card with 1:1 framed artwork,
 * full untruncated title, sample drinks, and recipe count pill.
 */
export const CategoryListCard = memo(function CategoryListCardItem({
  item,
  onPress,
}: CategoryListCardProps) {
  const { theme } = useTheme();
  const s = useDashboardStyles();

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.catCard,
        pressed && theme.styles.cardPressed,
      ]}>
      {/* 1:1 Framed Artwork (matches 512x512 WebP without cropping) */}
      <View style={s.catThumbWrap}>
        <SkeletonImage
          uri={item.imageUri}
          style={s.catThumbImage}
          containerStyle={s.catThumbImage}
          borderRadius={16}
          fallback={
            <CollectionIcon name={item.icon} color={theme.colors.accent} />
          }
        />
      </View>

      {/* Full Title + Subtitle + Count */}
      <View style={s.catBody}>
        <AppText variant="title" style={s.catTitle}>
          {item.title}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {item.vibe}
        </AppText>
        <View style={s.catMetaRow}>
          <View style={s.catCountPill}>
            <AppText variant="caption" tone="accent" style={s.catCountText}>
              {item.recipeCount > 0 ? `${item.recipeCount} recipes` : 'Explore'}
            </AppText>
          </View>
        </View>
      </View>

      {/* Subtle Chevron */}
      <View style={s.catArrowCircle}>
        <ChevronRight
          size={16}
          color={theme.colors.textSecondary}
          strokeWidth={2.2}
        />
      </View>
    </Pressable>
  );
});
