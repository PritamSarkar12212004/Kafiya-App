import React from 'react';
import { View } from 'react-native';
import { SkeletonBox } from '../../../core/components';
import { makeStyles } from '../../../core/theme';

type Props = {
  count?: number;
};

/** Placeholder for the full-width brew-collection cards. */
export function CategoryCardSkeleton({ count = 3 }: Props) {
  const s = useStyles();

  return (
    <View style={s.list}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={s.card}>
          <SkeletonBox width={84} height={84} borderRadius={18} />
          <View style={s.body}>
            <SkeletonBox width="70%" height={18} />
            <SkeletonBox width="50%" height={12} />
            <SkeletonBox width={82} height={20} borderRadius={999} />
          </View>
          <SkeletonBox width={30} height={30} borderRadius={999} />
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
  card: {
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
