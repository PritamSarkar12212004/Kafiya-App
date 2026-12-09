import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Check, ShieldAlert, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppText, ScreenContainer } from '../../../core/components';
import { authStore, useAuthStore } from '../../../core/store/authStore';
import { popup } from '../../../core/store/popupStore';
import { makeStyles, useTheme } from '../../../core/theme';
import { queryClient } from '../../../core/util/queryClient';
import { authApi } from '../../auth/services/authApi';

const REMOVED = [
  'Your name, phone number and email',
  'Every signed-in device and refresh token',
  'Your brew history and caffeine log',
  'Saved preferences tied to this account',
];

const KEPT = ['The app opens with a fresh account screen', 'Device theme and language stay as they are'];

/** Profile → Delete account. Same job as BillKarta's delete flow, Kafiya voice. */
export default function DeleteAccountScreen() {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useStyles();
  const { user, refreshToken } = useAuthStore();
  const [deleting, setDeleting] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const performDelete = async () => {
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      queryClient.clear();
      authStore.clearSession();
      popup.success(
        'Account deleted',
        'Your account and session data have been removed. Thanks for brewing with Kafiya.',
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not delete the account.';
      popup.error('Deletion failed', message);
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete account?',
      'This permanently removes your Kafiya account, sign-in sessions and brew history. This cannot be undone.',
      [
        { text: 'Keep account', style: 'cancel' },
        {
          text: 'Delete permanently',
          style: 'destructive',
          onPress: () => {
            void performDelete();
          },
        },
      ],
      { cancelable: true },
    );
  };

  // Session cleanup also drops the stored refresh token server-side.
  void refreshToken;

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
          <AppText variant="title">Delete account</AppText>
          <View style={s.headerSpacer} />
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.dangerCard}>
          <View style={s.dangerIcon}>
            <ShieldAlert size={26} color={theme.colors.danger} strokeWidth={2} />
          </View>
          <AppText variant="overline" tone="danger" style={s.dangerOverline}>
            PERMANENT ACTION
          </AppText>
          <AppText variant="h3" style={s.dangerTitle}>
            This can&apos;t be undone
          </AppText>
          <AppText variant="bodySm" tone="secondary" style={s.dangerText}>
            Deleting your account closes the door for good. Here is exactly what
            goes with it.
          </AppText>
        </View>

        <View style={s.section}>
          <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
            WHAT GETS DELETED
          </AppText>
          <View style={s.card}>
            {REMOVED.map((item, idx) => (
              <View
                key={item}
                style={[s.row, idx === REMOVED.length - 1 && s.rowLast]}>
                <Trash2 size={15} color={theme.colors.danger} strokeWidth={2} />
                <AppText variant="bodySm" tone="secondary" style={s.rowText}>
                  {item}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
            WHAT STAYS
          </AppText>
          <View style={s.card}>
            {KEPT.map((item, idx) => (
              <View key={item} style={[s.row, idx === KEPT.length - 1 && s.rowLast]}>
                <Check size={15} color={theme.colors.success} strokeWidth={2.6} />
                <AppText variant="bodySm" tone="secondary" style={s.rowText}>
                  {item}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        {isAdmin ? (
          <View style={s.adminNote}>
            <AppText variant="caption" tone="warning" style={s.adminNoteText}>
              Admin accounts can&apos;t delete themselves. Ask another admin to
              demote this account first, then come back here.
            </AppText>
          </View>
        ) : (
          <AppButton
            title={deleting ? 'Deleting…' : 'Delete my account'}
            variant="secondary"
            size="lg"
            loading={deleting}
            onPress={confirmDelete}
            style={s.dangerBtn}
            leftIcon={
              !deleting ? (
                <Trash2 size={17} color={theme.colors.danger} strokeWidth={2.2} />
              ) : undefined
            }
          />
        )}

        <AppText variant="caption" tone="tertiary" style={s.footnote}>
          Changed your mind? Head back — nothing has been removed yet.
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
    gap: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  dangerCard: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.dangerSoft,
    borderWidth: size.hairline,
    borderColor: colors.danger,
  },
  dangerIcon: {
    width: 62,
    height: 62,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dangerOverline: {
    fontSize: 10,
    letterSpacing: 1.4,
  },
  dangerTitle: {
    textAlign: 'center',
  },
  dangerText: {
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 2,
  },
  section: {
    gap: spacing.sm,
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
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowText: {
    flex: 1,
    lineHeight: 19,
  },
  adminNote: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
    borderWidth: size.hairline,
    borderColor: colors.warning,
  },
  adminNoteText: {
    lineHeight: 18,
  },
  dangerBtn: {
    borderColor: colors.danger,
  },
  footnote: {
    textAlign: 'center',
  },
}));
