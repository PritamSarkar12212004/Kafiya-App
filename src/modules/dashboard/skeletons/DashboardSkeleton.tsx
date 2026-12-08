import React from 'react';
import { ScrollView, View } from 'react-native';
import { SkeletonBox, SkeletonGroup } from '../../../core/components';
import { makeStyles } from '../../../core/theme';
import {
  CategoryCardSkeleton,
  RecipePosterSkeleton,
} from '../../catalog';

/**
 * First-load placeholder for the dashboard.
 *
 * Everything pulses from a single {@link SkeletonGroup} driver, and the layout
 * mirrors the real screen (intro → tracker → gear chips → carousel →
 * collections) so content does not jump when data lands.
 */
export function DashboardSkeleton() {
  const s = useStyles();

  return (
    <SkeletonGroup>
      <ScrollView
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}>
        <View style={s.introWrap}>
          <View style={s.rowBetween}>
            <View style={s.gapSm}>
              <SkeletonBox width={104} height={10} />
              <SkeletonBox width={190} height={26} />
            </View>
            <SkeletonBox width={44} height={44} borderRadius={999} />
          </View>
        </View>

        {/* Caffeine tracker */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <SkeletonBox width={140} height={14} />
            <SkeletonBox width={54} height={22} borderRadius={999} />
          </View>
          <SkeletonBox width="100%" height={8} borderRadius={999} style={s.mt12} />
          <View style={s.rowBetween}>
            <SkeletonBox width={90} height={12} />
            <SkeletonBox width={70} height={12} />
          </View>
        </View>

        {/* Gear chips */}
        <View style={s.chipSection}>
          <SkeletonBox width={160} height={10} />
          <View style={s.chipRow}>
            {[86, 104, 120, 92].map((width, idx) => (
              <SkeletonBox
                key={idx}
                width={width}
                height={32}
                borderRadius={999}
              />
            ))}
          </View>
        </View>

        <View style={s.sectionHeader}>
          <View style={s.gapSm}>
            <SkeletonBox width={110} height={10} />
            <SkeletonBox width={150} height={22} />
          </View>
          <SkeletonBox width={62} height={18} borderRadius={999} />
        </View>

        <RecipePosterSkeleton />

        <View style={s.sectionHeader}>
          <View style={s.gapSm}>
            <SkeletonBox width={120} height={10} />
            <SkeletonBox width={170} height={22} />
          </View>
          <SkeletonBox width={62} height={18} borderRadius={999} />
        </View>

        <CategoryCardSkeleton count={3} />
      </ScrollView>
    </SkeletonGroup>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size }) => ({
  scrollContent: {
    paddingBottom: spacing['4xl'],
  },
  introWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gapSm: {
    gap: spacing.xs + 2,
  },
  card: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  mt12: {
    marginTop: 12,
  },
  chipSection: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
}));
