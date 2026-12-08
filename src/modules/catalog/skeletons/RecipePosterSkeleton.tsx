import React from 'react';
import { ScrollView, View } from 'react-native';
import { SkeletonBox } from '../../../core/components';
import { makeStyles } from '../../../core/theme';

type Props = {
  count?: number;
  width?: number;
  height?: number;
};

/** Placeholder for the "Iconic 10" horizontal poster carousel. */
export function RecipePosterSkeleton({
  count = 3,
  width = 248,
  height = 286,
}: Props) {
  const s = useStyles();

  return (
    <ScrollView
      horizontal
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={[s.card, { width, height }]}>
          <View style={s.rowBetween}>
            <SkeletonBox width={36} height={24} />
            <SkeletonBox width={76} height={20} borderRadius={999} />
          </View>
          <View style={s.center}>
            <SkeletonBox width={92} height={92} borderRadius={999} />
          </View>
          <View style={s.footer}>
            <SkeletonBox width="78%" height={18} />
            <SkeletonBox width="92%" height={12} />
            <View style={s.rowBetween}>
              <SkeletonBox width={110} height={12} />
              <SkeletonBox width={28} height={28} borderRadius={999} />
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size }) => ({
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    gap: spacing.xs + 2,
  },
}));
