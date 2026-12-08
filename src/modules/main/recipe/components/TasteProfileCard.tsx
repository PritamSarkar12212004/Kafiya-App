import React from 'react';
import { View } from 'react-native';
import { AppText } from '../../../../core/theme';
import { useRecipeDetailStyles } from '../styles/recipeDetailStyles';

type TasteProfileCardProps = {
  sweetness: number;
  acidity: number;
  body: number;
};

function TasteMeter({ label, value }: { label: string; value: number }) {
  const s = useRecipeDetailStyles();
  const pct = Math.min(100, Math.max(8, (value / 5) * 100));

  return (
    <View style={s.tasteRow}>
      <View style={s.tasteLabelRow}>
        <AppText variant="label" tone="secondary">
          {label}
        </AppText>
        <AppText variant="caption" tone="gold">
          {value} / 5
        </AppText>
      </View>
      <View style={s.tasteTrack}>
        <View style={[s.tasteFill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

export function TasteProfileCard({
  sweetness,
  acidity,
  body,
}: TasteProfileCardProps) {
  const s = useRecipeDetailStyles();

  return (
    <View style={s.tasteCard}>
      <TasteMeter label="Sweetness" value={sweetness} />
      <TasteMeter label="Acidity" value={acidity} />
      <TasteMeter label="Body" value={body} />
    </View>
  );
}
