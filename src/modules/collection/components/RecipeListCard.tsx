import React, { memo } from 'react';
import { Pressable, View } from 'react-native';
import { ArrowUpRight, Coffee } from 'lucide-react-native';
import { AppText, useTheme } from '../../../core/theme';
import type { WorldFamousCoffee } from '../../catalog/types';
import { useCollectionStyles } from '../styles/collection.styles';

type Props = {
  item: WorldFamousCoffee;
  onPress: (item: WorldFamousCoffee) => void;
};

/** Editorial recipe row used by collection and search lists. */
export const RecipeListCard = memo(function RecipeListCardItem({
  item,
  onPress,
}: Props) {
  const { theme } = useTheme();
  const s = useCollectionStyles();
  const methodUpper = item.method.toUpperCase();
  const overline =
    item.origin && item.origin.toUpperCase() !== methodUpper
      ? `${item.origin} · ${methodUpper}`
      : methodUpper;

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.recipeCard,
        pressed && theme.styles.cardPressed,
      ]}
    >
      <View style={s.rankBadge}>
        <Coffee size={22} color={theme.colors.onPrimary} strokeWidth={1.9} />
      </View>

      <View style={s.cardBody}>
        <AppText variant="overline" tone="gold">
          {overline}
        </AppText>
        <AppText variant="title" numberOfLines={1}>
          {item.name}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={2}>
          {item.tastingNote}
        </AppText>

        <View style={s.cardMetaRow}>
          <View style={s.specPill}>
            <AppText variant="caption" tone="secondary">
              {item.dose} · {item.temp} · {item.time}
            </AppText>
          </View>
        </View>
      </View>

      <View style={s.arrowCircle}>
        <ArrowUpRight size={16} color={theme.colors.accent} strokeWidth={2.2} />
      </View>
    </Pressable>
  );
});
