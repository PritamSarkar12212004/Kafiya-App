import React, { memo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { AppText, makeStyles } from '../../../core/theme';
import type { GearFilterId } from '../../catalog/types';

const GEAR_OPTIONS: Array<{ id: GearFilterId; label: string }> = [
  { id: 'all', label: 'All Gear' },
  { id: 'manual', label: 'No Machine' },
  { id: 'machine', label: 'Espresso Machine' },
  { id: 'milk', label: 'With Milk' },
  { id: 'iced', label: 'Over Ice' },
];

type KitchenGearBarProps = {
  selected: GearFilterId;
  onSelect: (id: GearFilterId) => void;
};

/**
 * Interactive "What's in My Kitchen?" filter strip for quick gear matching.
 */
export const KitchenGearBar = memo(function KitchenGearBarItem({
  selected,
  onSelect,
}: KitchenGearBarProps) {
  const s = useStyles();

  return (
    <View style={s.wrap}>
      <AppText variant="overline" tone="tertiary" style={s.label}>
        WHAT&apos;S IN YOUR KITCHEN?
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.row}>
        {GEAR_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(opt.id)}
              accessibilityRole="button"
              style={[s.chip, active && s.chipActive]}>
              <AppText
                variant="caption"
                tone={active ? 'onPrimary' : 'secondary'}>
                {opt.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

const useStyles = makeStyles(({ colors, spacing, radius, size }) => ({
  wrap: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  label: {
    paddingHorizontal: spacing.lg,
  },
  row: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
}));
