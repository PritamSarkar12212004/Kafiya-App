import React from 'react';
import { Pressable, View } from 'react-native';
import { RotateCcw, Zap } from 'lucide-react-native';
import {
  brewSession,
  DAILY_CAFFEINE_LIMIT_MG,
  useBrewSession,
} from '../../../../core/store/brewSessionStore';
import { AppText, makeStyles, useTheme } from '../../../../core/theme';

/**
 * Compact daily caffeine progress card shown on the Kafiya Dashboard.
 */
export function CaffeineTrackerCard() {
  const { theme } = useTheme();
  const s = useStyles();
  const { caffeineMgToday, cupsBrewedToday, lastBrewedName } = useBrewSession();

  const pct = Math.min(100, (caffeineMgToday / DAILY_CAFFEINE_LIMIT_MG) * 100);
  const isNearLimit = caffeineMgToday >= 320;

  return (
    <View style={s.card}>
      <View style={s.topRow}>
        <View style={s.titleRow}>
          <View style={s.iconBadge}>
            <Zap
              size={15}
              color={isNearLimit ? theme.colors.warning : theme.colors.accent}
              strokeWidth={2.2}
            />
          </View>
          <View>
            <AppText variant="overline" tone="gold">
              TODAY&apos;S CAFFEINE
            </AppText>
            <AppText variant="title">
              {caffeineMgToday} / {DAILY_CAFFEINE_LIMIT_MG} mg
            </AppText>
          </View>
        </View>

        {caffeineMgToday > 0 ? (
          <Pressable
            onPress={brewSession.resetToday}
            accessibilityRole="button"
            accessibilityLabel="Reset daily caffeine log"
            style={({ pressed }) => [
              s.resetBtn,
              pressed && theme.styles.cardPressed,
            ]}>
            <RotateCcw
              size={13}
              color={theme.colors.textSecondary}
              strokeWidth={2.2}
            />
          </Pressable>
        ) : (
          <AppText variant="caption" tone="tertiary">
            0 cups yet
          </AppText>
        )}
      </View>

      <View style={s.track}>
        <View
          style={[
            s.fill,
            {
              width: `${pct}%`,
              backgroundColor: isNearLimit
                ? theme.colors.warning
                : theme.colors.accent,
            },
          ]}
        />
      </View>

      <AppText variant="caption" tone="secondary" numberOfLines={1}>
        {cupsBrewedToday > 0 && lastBrewedName
          ? `${cupsBrewedToday} ${cupsBrewedToday === 1 ? 'cup' : 'cups'} brewed · Last: ${lastBrewedName}`
          : 'Finish a Guided Brew to log your daily intake automatically.'}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  card: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
    ...shadow.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: radius.pill,
  },
}));
