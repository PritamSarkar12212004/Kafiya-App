import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Check, Monitor, Moon, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ScreenContainer } from '../../../core/components';
import { useT } from '../../../core/i18n/translations';
import { makeStyles, useTheme } from '../../../core/theme';
import type { ThemeMode } from '../../../core/theme';

const OPTIONS: {
  mode: ThemeMode;
  label: string;
  hint: string;
  Icon: typeof Sun;
}[] = [
  { mode: 'light', label: 'Light', hint: 'Warm ivory, daylight reading', Icon: Sun },
  { mode: 'dark', label: 'Dark', hint: 'Espresso canvas, low light', Icon: Moon },
  { mode: 'system', label: 'System', hint: 'Follow the phone setting', Icon: Monitor },
];

/** Sub-screen of Profile → appearance, with all three modes selectable. */
export default function AppearanceScreen() {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme, mode, setMode } = useTheme();
  const s = useStyles();
  const t = useT();

  return (
    <ScreenContainer edges={['bottom']}>
      <View style={[s.header, { paddingTop: top }]}>
        <View style={s.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [s.backBtn, pressed && theme.styles.cardPressed]}>
            <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <AppText variant="title">{t.appearance}</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
          {t.themeMode}
        </AppText>

        <View style={s.card}>
          {OPTIONS.map(({ mode: value, label, hint, Icon }, idx) => {
            const active = value === mode;
            const isLast = idx === OPTIONS.length - 1;
            return (
              <Pressable
                key={value}
                onPress={() => setMode(value)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  s.row,
                  isLast && s.rowLast,
                  pressed && theme.styles.cardPressed,
                ]}>
                <View style={[s.iconWrap, active && s.iconWrapActive]}>
                  <Icon
                    size={17}
                    color={active ? theme.colors.accent : theme.colors.textSecondary}
                    strokeWidth={2}
                  />
                </View>
                <View style={s.rowText}>
                  <AppText variant="body" style={active ? s.rowLabelActive : undefined}>
                    {label}
                  </AppText>
                  <AppText variant="caption" tone="tertiary">
                    {hint}
                  </AppText>
                </View>
                {active ? (
                  <View style={s.checkCircle}>
                    <Check size={14} color={theme.colors.onPrimary} strokeWidth={2.5} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <AppText variant="caption" tone="tertiary" style={s.footnote}>
          Your choice is saved on this device and applies to every screen.
        </AppText>
      </ScrollView>
    </ScreenContainer>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  headerRow: {
    height: size.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: size.controlSm,
    height: size.controlSm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: size.controlSm,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing['4xl'],
  },
  sectionTitle: {
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.accentSoft,
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  rowLabelActive: {
    fontWeight: '700',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footnote: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
    lineHeight: 17,
  },
}));
