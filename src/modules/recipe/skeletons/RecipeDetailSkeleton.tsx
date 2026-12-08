import React from 'react';
import { View } from 'react-native';
import { SkeletonBox } from '../../../core/components';
import { makeStyles } from '../../../core/theme';

/**
 * Full-page skeleton matching RecipeDetailScreen while expanded recipe data loads.
 */
export function RecipeDetailSkeleton() {
  const s = useStyles();
  return (
    <View style={s.detailWrap}>
      <View style={s.heroSkeleton}>
        <SkeletonBox width={96} height={96} borderRadius={999} />
        <SkeletonBox width="65%" height={24} />
        <SkeletonBox width="85%" height={14} />
      </View>

      <View style={s.detailBody}>
        <SkeletonBox width="100%" height={52} borderRadius={999} />
        <SkeletonBox width="100%" height={132} borderRadius={24} />
        <View style={s.grid}>
          <SkeletonBox width="48%" height={76} borderRadius={18} />
          <SkeletonBox width="48%" height={76} borderRadius={18} />
          <SkeletonBox width="48%" height={76} borderRadius={18} />
          <SkeletonBox width="48%" height={76} borderRadius={18} />
        </View>
        <SkeletonBox width="40%" height={20} />
        <SkeletonBox width="100%" height={140} borderRadius={20} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius }) => ({
  detailWrap: {
    flex: 1,
  },
  heroSkeleton: {
    paddingTop: 72,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceSunken,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  detailBody: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
}));
