import React from 'react';
import { View } from 'react-native';
import { SkeletonBox, SkeletonGroup } from '../../../core/components';
import { makeStyles } from '../../../core/theme';
import { RecipeRowSkeleton } from '../../catalog';

/**
 * First-load placeholder for the collection screen: header block, search bar
 * and recipe rows — same rhythm as the real layout.
 */
export function CategoryRecipesSkeleton() {
  const s = useStyles();

  return (
    <SkeletonGroup>
      <View style={s.header}>
        <View style={s.rowBetween}>
          <SkeletonBox width={40} height={40} borderRadius={999} />
          <SkeletonBox width={92} height={24} borderRadius={999} />
        </View>
        <View style={s.meta}>
          <SkeletonBox width={110} height={10} />
          <SkeletonBox width={210} height={28} />
          <SkeletonBox width={160} height={12} />
        </View>
        <SkeletonBox width="100%" height={44} borderRadius={999} />
      </View>

      <RecipeRowSkeleton count={5} />
    </SkeletonGroup>
  );
}

const useStyles = makeStyles(({ spacing }) => ({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: {
    gap: spacing.xs + 2,
  },
}));
