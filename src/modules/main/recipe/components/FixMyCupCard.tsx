import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Wrench } from 'lucide-react-native';
import { AppText, makeStyles, useTheme } from '../../../../core/theme';

type TasteIssueId = 'sour' | 'bitter' | 'watery' | 'strong';

const DIAGNOSTICS: Record<
  TasteIssueId,
  { label: string; headline: string; fixes: string[] }
> = {
  sour: {
    label: 'Too Sour',
    headline: 'Under-extracted cup',
    fixes: [
      'Grind 1–2 clicks finer to slow extraction.',
      'Raise water temperature by +2°C.',
      'Extend brew or contact time by 10–15 seconds.',
    ],
  },
  bitter: {
    label: 'Too Bitter',
    headline: 'Over-extracted cup',
    fixes: [
      'Grind 1–2 clicks coarser for faster flow.',
      'Drop water temperature by 2–3°C.',
      'Stop the pull or steep 10 seconds earlier.',
    ],
  },
  watery: {
    label: 'Too Watery',
    headline: 'Low brew strength',
    fixes: [
      'Switch Strength above to "Bold" (+20% coffee dose).',
      'Reduce water slightly or use a finer grind.',
    ],
  },
  strong: {
    label: 'Too Strong',
    headline: 'High concentration',
    fixes: [
      'Switch Strength above to "Light" (-15% coffee dose).',
      'Bypass with 15–25ml hot filtered water after brewing.',
    ],
  },
};

const ISSUE_KEYS: TasteIssueId[] = ['sour', 'bitter', 'watery', 'strong'];

/**
 * Interactive "Fix My Cup" taste troubleshooter for home baristas.
 */
export function FixMyCupCard() {
  const { theme } = useTheme();
  const s = useStyles();
  const [selected, setSelected] = useState<TasteIssueId | null>(null);
  const activeDiag = selected ? DIAGNOSTICS[selected] : null;

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <View style={s.iconWrap}>
          <Wrench size={15} color={theme.colors.accent} strokeWidth={2.2} />
        </View>
        <View style={s.headerText}>
          <AppText variant="overline" tone="gold">
            FIX MY CUP
          </AppText>
          <AppText variant="bodySm" tone="secondary">
            Tap how your last cup tasted for instant dial-in advice.
          </AppText>
        </View>
      </View>

      <View style={s.chipRow}>
        {ISSUE_KEYS.map((key) => {
          const isSelected = selected === key;
          return (
            <Pressable
              key={key}
              onPress={() => setSelected(isSelected ? null : key)}
              accessibilityRole="button"
              style={[s.chip, isSelected && s.chipActive]}>
              <AppText
                variant="caption"
                tone={isSelected ? 'onPrimary' : 'secondary'}>
                {DIAGNOSTICS[key].label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {activeDiag ? (
        <View style={s.resultBox}>
          <AppText variant="labelStrong" tone="accent">
            {activeDiag.headline}
          </AppText>
          {activeDiag.fixes.map((fix, idx) => (
            <AppText key={idx} variant="caption" tone="secondary">
              • {fix}
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  resultBox: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
}));
