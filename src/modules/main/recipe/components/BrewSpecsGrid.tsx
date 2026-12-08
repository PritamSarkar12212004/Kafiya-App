import React from 'react';
import { View } from 'react-native';
import { Droplets, Flame, SlidersHorizontal, Thermometer } from 'lucide-react-native';
import { AppText, useTheme } from '../../../../core/theme';
import { useRecipeDetailStyles } from '../styles/recipeDetailStyles';

type BrewSpecsGridProps = {
  coffeeG: number;
  waterMl: number;
  temp: string;
  grindLevel: string;
  multiplier: number;
};

function fmtNum(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * 2x2 grid of key brewing specs with live-scaled coffee dose & water volume.
 */
export function BrewSpecsGrid({
  coffeeG,
  waterMl,
  temp,
  grindLevel,
  multiplier,
}: BrewSpecsGridProps) {
  const { theme } = useTheme();
  const s = useRecipeDetailStyles();

  return (
    <View style={s.specsGrid}>
      <View style={s.specTile}>
        <View style={s.specHeader}>
          <Flame size={14} color={theme.colors.accent} strokeWidth={2} />
          <AppText variant="caption" tone="tertiary">
            Coffee Dose
          </AppText>
        </View>
        <AppText variant="h3">{fmtNum(coffeeG * multiplier)} g</AppText>
      </View>

      <View style={s.specTile}>
        <View style={s.specHeader}>
          <Droplets size={14} color={theme.colors.accent} strokeWidth={2} />
          <AppText variant="caption" tone="tertiary">
            Water / Base
          </AppText>
        </View>
        <AppText variant="h3">{fmtNum(waterMl * multiplier)} ml</AppText>
      </View>

      <View style={s.specTile}>
        <View style={s.specHeader}>
          <Thermometer size={14} color={theme.colors.accent} strokeWidth={2} />
          <AppText variant="caption" tone="tertiary">
            Brew Temp
          </AppText>
        </View>
        <AppText variant="h3">{temp}</AppText>
      </View>

      <View style={s.specTile}>
        <View style={s.specHeader}>
          <SlidersHorizontal size={14} color={theme.colors.accent} strokeWidth={2} />
          <AppText variant="caption" tone="tertiary">
            Grind Size
          </AppText>
        </View>
        <AppText variant="h3" numberOfLines={1}>
          {grindLevel}
        </AppText>
      </View>
    </View>
  );
}
