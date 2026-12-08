import React from 'react';
import { View } from 'react-native';
import { SkeletonBox } from '../../../core/components';
import { makeStyles } from '../../../core/theme';

type Props = {
  count?: number;
};

/** Placeholder rows for collection / search recipe lists. */
export function RecipeRowSkeleton({ count = 5 }: Props) {
  const s = useStyles();

  return (
    <View style={s.list}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={s.row}>
          <SkeletonBox width={68} height={68} borderRadius={16} />
          <View style={s.body}>
            <SkeletonBox width="68%" height={16} />
            <SkeletonBox width="90%" height={12} />
            <SkeletonBox width={74} height={18} borderRadius={999} />
          </View>
          <SkeletonBox width={32} height={32} borderRadius={999} />
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size }) => ({
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  body: {
    flex: 1,
    gap: spacing.xs + 2,
  },
}));
