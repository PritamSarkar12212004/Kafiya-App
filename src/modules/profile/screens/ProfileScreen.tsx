import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  ChevronRight,
  Globe,
  LogOut,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  ScreenContainer,
  SkeletonBox,
  SkeletonGroup,
} from '../../../core/components';
import { useLocales } from '../../../core/i18n/translations';
import { useAuthStore, authStore } from '../../../core/store/authStore';
import { useLocale } from '../../../core/store/localeStore';
import { makeStyles, useTheme } from '../../../core/theme';
import { APP_VERSION } from '../../../core/version';
import type { RootStackParamList } from '../../../core/navigation/RootNavigation';
import { authApi } from '../../auth/services/authApi';
import { useLegalDocs } from '../../legal/api/legal.api';
import { policyWebUrl } from '../../../core/constants/api.constants';

const ProfileScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { top } = useSafeAreaInsets();
  const { theme, mode, isDark } = useTheme();
  const s = useStyles();
  const { user, refreshToken } = useAuthStore();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken).catch(() => {});
      }
    } finally {
      // authStore.clearSession also clears queryClient, persisted cache, and brewSession.
      authStore.clearSession();
      setLoggingOut(false);
    }
  };
  const activeLocale = useLocale();
  const localesQuery = useLocales();
  const legalQuery = useLegalDocs();

  const locales = localesQuery.data ?? [];
  const activeLanguage =
    locales.find(loc => loc.code === activeLocale)?.label ?? activeLocale;
  const themeLabel =
    mode === 'system' ? 'System' : isDark ? 'Dark' : 'Light';

  const displayName =
    user?.name?.trim() ||
    (user?.phone ? `+91 ${user.phone}` : user?.email || 'Kafiya Barista');
  const subtitle =
    user?.email || (user?.phone ? `+91 ${user.phone}` : 'Signed in');
  const policies = legalQuery.data ?? [];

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
            ]}>
            <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <AppText variant="title">Profile &amp; Preferences</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Identity card — taps into Personal details */}
        <Pressable
          onPress={() => navigation.navigate('AccountDetails')}
          accessibilityRole="button"
          accessibilityLabel="Open personal details"
          style={({ pressed }) => [s.profileCard, pressed && theme.styles.cardPressed]}>
          <View style={s.avatarCircle}>
            <AppText variant="body" tone="accent" style={s.avatarText}>
              KA
            </AppText>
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
          <ChevronRight
            size={18}
            color={theme.colors.textTertiary}
            strokeWidth={2}
          />
        </Pressable>

        {/* Preferences group */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <Palette size={13} color={theme.colors.accent} strokeWidth={2} />
            <AppText variant="overline" tone="gold">
              PREFERENCES
            </AppText>
          </View>

          <View style={s.card}>
            <Pressable
              onPress={() => navigation.navigate('Appearance')}
              accessibilityRole="button"
              style={({ pressed }) => [s.row, pressed && theme.styles.cardPressed]}>
              <View style={s.rowIcon}>
                {isDark ? (
                  <Sun size={17} color={theme.colors.accent} strokeWidth={2} />
                ) : (
                  <Moon size={17} color={theme.colors.textSecondary} strokeWidth={2} />
                )}
              </View>
              <View style={s.rowText}>
                <AppText variant="body">Appearance</AppText>
                <AppText variant="caption" tone="tertiary">
                  Light, dark or match your phone
                </AppText>
              </View>
              <View style={s.valuePill}>
                <AppText variant="caption" tone="accent" style={s.valueText}>
                  {themeLabel}
                </AppText>
              </View>
              <ChevronRight
                size={16}
                color={theme.colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('LanguagePrefs')}
              accessibilityRole="button"
              style={({ pressed }) => [
                s.row,
                s.rowLast,
                pressed && theme.styles.cardPressed,
              ]}>
              <View style={s.rowIcon}>
                <Globe size={17} color={theme.colors.accent} strokeWidth={2} />
              </View>
              <View style={s.rowText}>
                <AppText variant="body">Language</AppText>
                <AppText variant="caption" tone="tertiary">
                  {locales.length > 0
                    ? `${locales.length} languages available`
                    : localesQuery.isError
                    ? 'Offline — tap to retry sync'
                    : 'Loading languages…'}
                </AppText>
              </View>
              <View style={s.valuePill}>
                <AppText variant="caption" tone="accent" style={s.valueText}>
                  {activeLanguage}
                </AppText>
              </View>
              <ChevronRight
                size={16}
                color={theme.colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>
          </View>
        </View>

        {/* Legal group — every published policy becomes its own row */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <ShieldCheck size={13} color={theme.colors.accent} strokeWidth={2} />
            <AppText variant="overline" tone="gold">
              LEGAL
            </AppText>
          </View>

          <View style={s.card}>
            {legalQuery.isLoading ? (
              <SkeletonGroup>
                {[0, 1].map((idx) => (
                  <View
                    key={idx}
                    style={[s.row, idx === 1 && s.rowLast]}>
                    <SkeletonBox width={36} height={36} borderRadius={18} />
                    <View style={[s.rowText, s.skeletonGap]}>
                      <SkeletonBox width="52%" height={14} borderRadius={6} />
                      <SkeletonBox width="78%" height={11} borderRadius={5} />
                    </View>
                  </View>
                ))}
              </SkeletonGroup>
            ) : policies.length === 0 ? (
              <View style={s.row}>
                <AppText variant="bodySm" tone="tertiary">
                  No published policies yet.
                </AppText>
              </View>
            ) : (
              policies.map((doc, idx) => (
                <Pressable
                  key={doc.slug}
                  onPress={() => {
                    // Policies live on the website, not inside the app.
                    Linking.openURL(policyWebUrl(doc.slug)).catch(() => {});
                  }}
                  accessibilityRole="link"
                  accessibilityHint="Opens the policy on the Kafiya website"
                  style={({ pressed }) => [
                    s.row,
                    idx === policies.length - 1 && s.rowLast,
                    pressed && theme.styles.cardPressed,
                  ]}>
                  <View style={s.rowIcon}>
                    <ShieldCheck
                      size={17}
                      color={theme.colors.textSecondary}
                      strokeWidth={2}
                    />
                  </View>
                  <View style={s.rowText}>
                    <AppText variant="body">{doc.title}</AppText>
                    {doc.summary ? (
                      <AppText variant="caption" tone="tertiary" numberOfLines={1}>
                        {doc.summary}
                      </AppText>
                    ) : null}
                  </View>
                  <ChevronRight
                    size={16}
                    color={theme.colors.textTertiary}
                    strokeWidth={2}
                  />
                </Pressable>
              ))
            )}
          </View>
        </View>

        <View style={s.footnote}>
          <AppText variant="overline" tone="gold">
            KAFIYA BARISTA
          </AppText>
          <AppText variant="caption" tone="tertiary" style={s.footnoteText}>
            480+ coffee recipes, brew ratios and café-grade method notes.
          </AppText>
          <AppText variant="caption" tone="tertiary">
            Version {APP_VERSION}
          </AppText>
        </View>

        {/* Account actions — log out and the BillKarta-style delete flow */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <LogOut size={13} color={theme.colors.accent} strokeWidth={2} />
            <AppText variant="overline" tone="gold">
              ACCOUNT
            </AppText>
          </View>

          <View style={s.card}>
            <Pressable
              onPress={handleLogout}
              disabled={loggingOut}
              accessibilityRole="button"
              accessibilityState={{ busy: loggingOut }}
              style={({ pressed }) => [
                s.row,
                pressed && theme.styles.cardPressed,
              ]}>
              <View style={s.rowIcon}>
                <LogOut size={17} color={theme.colors.text} strokeWidth={2} />
              </View>
              <View style={s.rowText}>
                <AppText variant="body">
                  {loggingOut ? 'Logging out…' : 'Log out'}
                </AppText>
                <AppText variant="caption" tone="tertiary">
                  End the session on this device
                </AppText>
              </View>
              <ChevronRight
                size={16}
                color={theme.colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('DeleteAccount')}
              accessibilityRole="button"
              accessibilityLabel="Delete account"
              style={({ pressed }) => [
                s.row,
                s.rowLast,
                pressed && theme.styles.cardPressed,
              ]}>
              <View style={[s.rowIcon, s.rowIconDanger]}>
                <Trash2 size={17} color={theme.colors.danger} strokeWidth={2} />
              </View>
              <View style={s.rowText}>
                <AppText variant="body" tone="danger">
                  Delete account
                </AppText>
                <AppText variant="caption" tone="tertiary">
                  Request removal — admin approval
                </AppText>
              </View>
              <ChevronRight
                size={16}
                color={theme.colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>
          </View>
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
  avatarText: {
    fontWeight: '700',
    letterSpacing: 0.8,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: {
    backgroundColor: colors.dangerSoft,
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  skeletonGap: {
    gap: 6,
  },
  valuePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  valueText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '700',
  },
  footnote: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  footnoteText: {
    textAlign: 'center',
    lineHeight: 17,
  },
}));

export default ProfileScreen;
