import React from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Check, Globe } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trackEvent } from '../../../core/analytics/tracker';
import {
  AppText,
  ScreenContainer,
  SkeletonBox,
  SkeletonGroup,
} from '../../../core/components';
import { NetworkErrorState } from '../../../core/components/states/NetworkErrorState';
import { useLocales, useT } from '../../../core/i18n/translations';
import {
  localeStore,
  useLocale,
  type LocaleOption,
} from '../../../core/store/localeStore';
import { popup } from '../../../core/store/popupStore';
import { makeStyles, useTheme } from '../../../core/theme';
import { queryClient } from '../../../core/util/queryClient';

/** Sub-screen of Profile → the full language list, opened from its summary row. */
export default function LanguageScreen() {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useStyles();
  const t = useT();
  const activeLocale = useLocale();
  const localesQuery = useLocales();
  const locales = localesQuery.data ?? [];
  const hasCachedLocales = locales.length > 0;
  const fetchFailed = localesQuery.isError && !hasCachedLocales;
  const isSyncing = localesQuery.isLoading || localesQuery.isRefetching;

  const activeLabel =
    locales.find(loc => loc.code === activeLocale)?.label ?? activeLocale;

  const statusTone = fetchFailed
    ? theme.colors.danger
    : isSyncing
    ? theme.colors.accent
    : theme.colors.success;

  const statusLabel = fetchFailed
    ? 'Offline'
    : isSyncing
    ? 'Syncing…'
    : `${locales.length} available`;

  const handleRetry = () => {
    localesQuery.refetch();
  };

  const handleSelect = (loc: LocaleOption) => {
    localeStore.setLocale(loc.code);
    trackEvent('language_change', {
      targetId: loc.code,
      targetTitle: loc.label,
    });
    queryClient.invalidateQueries();
    popup.success(t.languageUpdatedTitle, `${loc.label} (${loc.nativeLabel})`);
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <View style={[s.header, { paddingTop: top }]}>
        <View style={s.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              s.backBtn,
              pressed && theme.styles.cardPressed,
            ]}
          >
            <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <AppText variant="title">{t.language}</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={localesQuery.isRefetching}
            onRefresh={handleRetry}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
      >
        <View style={s.heroCard}>
          <View style={s.heroIcon}>
            <Globe size={16} color={theme.colors.onPrimary} strokeWidth={2.2} />
          </View>
          <View style={s.heroMeta}>
            <AppText variant="caption" tone="tertiary">
              Current language
            </AppText>
            <AppText variant="body" style={s.heroName}>
              {activeLabel}
            </AppText>
          </View>
          <View style={s.statusRow}>
            <View style={[s.statusDot, { backgroundColor: statusTone }]} />
            <AppText variant="caption" style={s.statusLabel}>
              {statusLabel}
            </AppText>
          </View>
        </View>

        {fetchFailed ? (
          <NetworkErrorState
            compact
            error={localesQuery.error}
            title="Can't load languages"
            message="We couldn't reach the kitchen, so the language list hasn't synced yet. Pull down or tap retry — the app keeps working meanwhile."
            onRetry={handleRetry}
            isRetrying={localesQuery.isRefetching}
            autoRetrySeconds={0}
            style={s.errorBlock}
          />
        ) : null}

        {localesQuery.isError && hasCachedLocales ? (
          <Pressable
            onPress={handleRetry}
            accessibilityRole="button"
            style={({ pressed }) => [
              s.staleBanner,
              pressed && theme.styles.cardPressed,
            ]}
          >
            <View style={s.statusDot} />
            <AppText variant="caption" tone="secondary" style={s.staleText}>
              Showing saved languages — tap to resync
            </AppText>
          </Pressable>
        ) : null}

        <View style={[s.card, fetchFailed && s.cardHidden]}>
          {localesQuery.isLoading && !hasCachedLocales ? (
            <SkeletonGroup>
              {[0, 1, 2, 3, 4].map(idx => (
                <View key={idx} style={s.row}>
                  <View style={{ gap: 6 }}>
                    <SkeletonBox width={110} height={15} />
                    <SkeletonBox width={70} height={11} />
                  </View>
                </View>
              ))}
            </SkeletonGroup>
          ) : (
            locales.map((loc, idx) => {
              const isSelected = loc.code === activeLocale;
              const isLast = idx === locales.length - 1;
              return (
                <Pressable
                  key={loc.code}
                  onPress={() => handleSelect(loc)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    s.row,
                    isLast && s.rowLast,
                    pressed && theme.styles.cardPressed,
                  ]}
                >
                  <View style={s.rowText}>
                    <AppText variant="body">{loc.label}</AppText>
                    <AppText variant="caption" tone="tertiary">
                      {loc.nativeLabel}
                    </AppText>
                  </View>
                  {isSelected ? (
                    <View style={s.checkCircle}>
                      <Check
                        size={14}
                        color={theme.colors.onPrimary}
                        strokeWidth={2.5}
                      />
                    </View>
                  ) : null}
                </Pressable>
              );
            })
          )}
        </View>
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
    gap: spacing.md,
    paddingBottom: spacing['4xl'],
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  heroIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMeta: {
    flex: 1,
  },
  heroName: {
    color: colors.onPrimary,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  statusLabel: {
    color: colors.onPrimary,
    opacity: 0.75,
  },
  errorBlock: {
    marginHorizontal: 0,
    marginTop: 0,
  },
  staleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.warningSoft,
    borderWidth: size.hairline,
    borderColor: colors.warning,
  },
  staleText: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.xs,
  },
  cardHidden: {
    display: 'none',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowText: {
    gap: 1,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
