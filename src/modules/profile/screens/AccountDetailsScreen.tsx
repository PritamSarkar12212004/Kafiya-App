import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, BadgeCheck, Mail, Phone, User as UserIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ScreenContainer } from '../../../core/components';
import { useAuthStore } from '../../../core/store/authStore';
import { makeStyles, useTheme } from '../../../core/theme';

/** Sub-screen of Profile → who is signed in and how. */
export default function AccountDetailsScreen() {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useStyles();
  const { user } = useAuthStore();

  const displayName =
    user?.name?.trim() ||
    (user?.phone ? `+91 ${user.phone}` : user?.email || 'Kafiya Barista');
  const initials = displayName
    .replace(/[^A-Za-z ]/g, '')
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

  const rows = [
    {
      Icon: Phone,
      label: 'Phone',
      value: user?.phone ? `+91 ${user.phone}` : 'Not linked',
    },
    {
      Icon: Mail,
      label: 'Email',
      value: user?.email?.trim() || 'Not linked',
    },
    {
      Icon: BadgeCheck,
      label: 'Sign-in method',
      value: user?.authProvider === 'google' ? 'Google Account' : 'Phone OTP',
    },
    {
      Icon: BadgeCheck,
      label: 'Plan',
      value: user?.role === 'ADMIN' ? 'Admin · Full access' : 'Barista · Full handbook',
    },
  ];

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
          <AppText variant="title">Personal details</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.heroCard}>
          <View style={s.avatarBig}>
            {initials ? (
              <AppText variant="h3" tone="accent" style={s.avatarText}>
                {initials}
              </AppText>
            ) : (
              <UserIcon size={26} color={theme.colors.accent} strokeWidth={2} />
            )}
          </View>
          <AppText variant="h3" style={s.heroName} numberOfLines={1}>
            {displayName}
          </AppText>
          <View style={s.rolePill}>
            <AppText variant="caption" tone="accent" style={s.roleText}>
              {user?.role === 'ADMIN' ? 'ADMIN' : 'BARISTA'}
            </AppText>
          </View>
        </View>

        <View style={s.card}>
          {rows.map(({ Icon, label, value }, idx) => (
            <View
              key={label}
              style={[s.row, idx === rows.length - 1 && s.rowLast]}>
              <View style={s.rowIcon}>
                <Icon size={16} color={theme.colors.accent} strokeWidth={2} />
              </View>
              <View style={s.rowText}>
                <AppText variant="caption" tone="tertiary">
                  {label}
                </AppText>
                <AppText variant="bodySm" numberOfLines={1} style={s.rowValue}>
                  {value}
                </AppText>
              </View>
            </View>
          ))}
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
    gap: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  heroCard: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.xs,
  },
  avatarBig: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  avatarText: {
    letterSpacing: 1,
  },
  heroName: {
    textAlign: 'center',
  },
  rolePill: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  roleText: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.9,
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
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  rowValue: {
    fontWeight: '600',
  },
}));
