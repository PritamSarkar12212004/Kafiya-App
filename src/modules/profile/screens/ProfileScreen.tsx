import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft,
  Check,
  Globe,
  LogOut,
  Moon,
  Sun,
  User as UserIcon,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trackEvent } from '../../../core/analytics/tracker';
import { AppButton, ScreenContainer, SkeletonBox } from '../../../core/components';
import { useLocales, useT } from '../../../core/i18n/translations';
import { authStore, useAuthStore } from '../../../core/store/authStore';
import {
  localeStore,
  useLocale,
  type LocaleOption,
} from '../../../core/store/localeStore';
import { popup } from '../../../core/store/popupStore';
import { AppText, makeStyles, useTheme } from '../../../core/theme';
import { queryClient } from '../../../core/util/queryClient';
import { authApi } from '../../auth/services/authApi';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme, isDark, toggleMode } = useTheme();
  const s = useStyles();
  const t = useT();
  const { user, refreshToken } = useAuthStore();
  const activeLocale = useLocale();
  const localesQuery = useLocales();
  const locales = localesQuery.data ?? [];
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSelectLocale = (loc: LocaleOption) => {
    localeStore.setLocale(loc.code);
    trackEvent('language_change', {
      targetId: loc.code,
      targetTitle: loc.label,
    });
    queryClient.invalidateQueries();
    popup.success(
      t.languageUpdatedTitle,
      `${loc.label} (${loc.nativeLabel})`,
    );
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken).catch(() => {});
      }
    } finally {
      queryClient.clear();
      authStore.clearSession();
      setLoggingOut(false);
    }
  };

  const displayName =
    user?.name?.trim() ||
    (user?.phone ? `+91 ${user.phone}` : user?.email || 'Kafiya Barista');
  const subtitle =
    user?.email || (user?.phone ? `+91 ${user.phone}` : 'Signed in');

  return (
    <ScreenContainer edges={['bottom']}>
      {/* Top Bar */}
      <View style={[s.header, { paddingTop: top }]}>
        <View style={s.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              s.backBtn,
              pressed && theme.styles.cardPressed,
            ]}>
            <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <AppText variant="title">{t.profileTitle}</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Account Card */}
        <View style={s.profileCard}>
          <View style={s.avatarCircle}>
            <UserIcon size={26} color={theme.colors.accent} strokeWidth={2} />
          </View>
          <View style={s.profileMeta}>
            <AppText variant="h3" numberOfLines={1}>
              {displayName}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {subtitle}
            </AppText>
            <View style={s.providerBadge}>
              <AppText variant="caption" tone="accent" style={s.providerText}>
                {user?.authProvider === 'google' ? 'Google Account' : 'Phone OTP'}
              </AppText>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <View style={s.section}>
          <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
            {t.appearance}
          </AppText>
          <Pressable
            onPress={toggleMode}
            accessibilityRole="button"
            style={({ pressed }) => [
              s.settingRow,
              pressed && theme.styles.cardPressed,
            ]}>
            <View style={s.rowLeft}>
              {isDark ? (
                <Sun size={18} color={theme.colors.accent} strokeWidth={2} />
              ) : (
                <Moon
                  size={18}
                  color={theme.colors.textSecondary}
                  strokeWidth={2}
                />
              )}
              <AppText variant="body">{t.themeMode}</AppText>
            </View>
            <AppText variant="label" tone="accent">
              {isDark ? t.dark : t.light}
            </AppText>
          </Pressable>
        </View>

        {/* Language Selector (Dynamic from Backend) */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <Globe size={14} color={theme.colors.accent} strokeWidth={2} />
            <AppText variant="overline" tone="gold">
              {t.language} {locales.length > 0 ? `(${locales.length})` : ''}
            </AppText>
          </View>

          <View style={s.langCard}>
            {localesQuery.isLoading ? (
              [0, 1, 2, 3].map((idx) => (
                <View key={idx} style={s.langRow}>
                  <View style={{ gap: 6 }}>
                    <SkeletonBox width={110} height={15} />
                    <SkeletonBox width={70} height={11} />
                  </View>
                </View>
              ))
            ) : (
              locales.map((loc, idx) => {
                const isSelected = loc.code === activeLocale;
                const isLast = idx === locales.length - 1;
                return (
                  <Pressable
                    key={loc.code}
                    onPress={() => handleSelectLocale(loc)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      s.langRow,
                      isLast && s.langRowLast,
                      pressed && theme.styles.cardPressed,
                    ]}>
                    <View>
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
        </View>

        {/* Logout */}
        <View style={s.logoutWrap}>
          <AppButton
            title={t.logOut}
            variant="secondary"
            size="lg"
            loading={loggingOut}
            onPress={handleLogout}
            style={s.logoutBtn}
            leftIcon={
              <LogOut size={16} color={theme.colors.danger} strokeWidth={2.2} />
            }
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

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
    gap: spacing.xl,
    paddingBottom: spacing['4xl'],
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.xs,
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMeta: {
    flex: 1,
    gap: 3,
  },
  providerBadge: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  providerText: {
    fontSize: 10,
    lineHeight: 14,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    paddingHorizontal: spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.xs,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: size.hairline,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 54,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  langCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
  },
  langRowLast: {
    borderBottomWidth: 0,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutWrap: {
    marginTop: spacing.sm,
  },
  logoutBtn: {
    borderColor: colors.danger,
  },
}));

export default ProfileScreen;
