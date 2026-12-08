import React from 'react';
import { Pressable, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { AppText, useTheme } from '../../../../core/theme';
import { useRecipeDetailStyles } from '../styles/recipeDetailStyles';

export type BrewStrength = 'light' | 'balanced' | 'bold';

export const STRENGTH_MULTIPLIER: Record<BrewStrength, number> = {
  light: 0.85,
  balanced: 1,
  bold: 1.2,
};

const STRENGTH_OPTIONS: Array<{ id: BrewStrength; label: string }> = [
  { id: 'light', label: 'Light' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'bold', label: 'Bold' },
];

const PRESETS = [1, 2, 3, 4, 6] as const;
const MIN_CUPS = 1;
const MAX_CUPS = 12;

type QuantityScalerCardProps = {
  servings: number;
  strength: BrewStrength;
  baseYieldMl: number;
  onChangeServings: (next: number) => void;
  onChangeStrength: (next: BrewStrength) => void;
};

/**
 * Interactive cup quantity & strength scaler that dynamically recalculates
 * total yield, coffee dose, water volume, caffeine, and all ingredients.
 */
export function QuantityScalerCard({
  servings,
  strength,
  baseYieldMl,
  onChangeServings,
  onChangeStrength,
}: QuantityScalerCardProps) {
  const { theme } = useTheme();
  const s = useRecipeDetailStyles();
  const totalYield = Math.round(baseYieldMl * servings);

  return (
    <View style={s.scalerCard}>
      <View style={s.scalerTopRow}>
        <View>
          <AppText variant="overline" tone="gold">
            CUSTOM QUANTITY
          </AppText>
          <AppText variant="title">
            {servings} {servings === 1 ? 'Cup' : 'Cups'} · {totalYield} ml
          </AppText>
        </View>

        <View style={s.stepperWrap}>
          <Pressable
            onPress={() => onChangeServings(Math.max(MIN_CUPS, servings - 1))}
            disabled={servings <= MIN_CUPS}
            accessibilityRole="button"
            accessibilityLabel="Decrease servings"
            style={[
              s.stepperBtn,
              servings <= MIN_CUPS && s.stepperBtnDisabled,
            ]}>
            <Minus size={16} color={theme.colors.text} strokeWidth={2.3} />
          </Pressable>

          <AppText variant="title" style={s.stepperValue}>
            {servings}
          </AppText>

          <Pressable
            onPress={() => onChangeServings(Math.min(MAX_CUPS, servings + 1))}
            disabled={servings >= MAX_CUPS}
            accessibilityRole="button"
            accessibilityLabel="Increase servings"
            style={[
              s.stepperBtn,
              servings >= MAX_CUPS && s.stepperBtnDisabled,
            ]}>
            <Plus size={16} color={theme.colors.text} strokeWidth={2.3} />
          </Pressable>
        </View>
      </View>

      {/* Quick Cup Presets */}
      <View style={s.presetRow}>
        {PRESETS.map((count) => {
          const active = servings === count;
          return (
            <Pressable
              key={count}
              onPress={() => onChangeServings(count)}
              accessibilityRole="button"
              style={[s.presetChip, active && s.presetChipActive]}>
              <AppText
                variant="label"
                tone={active ? 'onPrimary' : 'secondary'}>
                {count}×
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Strength Dial */}
      <View style={s.presetRow}>
        {STRENGTH_OPTIONS.map((opt) => {
          const active = strength === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onChangeStrength(opt.id)}
              accessibilityRole="button"
              style={[s.presetChip, active && s.presetChipActive]}>
              <AppText
                variant="caption"
                tone={active ? 'onPrimary' : 'secondary'}>
                {opt.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
