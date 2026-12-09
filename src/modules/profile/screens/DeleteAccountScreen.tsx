import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft,
  Check,
  Clock3,
  ExternalLink,
  ShieldAlert,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppText, ScreenContainer } from '../../../core/components';
import { useAuthStore } from '../../../core/store/authStore';
import { popup } from '../../../core/store/popupStore';
import { makeStyles, useTheme } from '../../../core/theme';
import { authApi, type DeletionRequest } from '../../auth/services/authApi';
import { deletionWebUrl } from '../../../core/constants/api.constants';

const REMOVED = [
  'Your name, phone number and email',
  'Every signed-in device and refresh token',
  'Your brew history and caffeine log',
  'Saved preferences tied to this account',
];

const KEPT = [
  'Your account stays active while an admin reviews the request',
  'You can keep using Kafiya until the request is approved',
];

function formatWhen(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Profile → Delete account.
 *
 * Deletion requests are filed on the website. The app only opens that page and
 * shows the status the backend reports; it never submits or deletes in-app.
 */
export default function DeleteAccountScreen() {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useStyles();
  const { user } = useAuthStore();
  const [request, setRequest] = useState<DeletionRequest | null>(null);

  const isAdmin = user?.role === 'ADMIN';
  const isPending = request?.status === 'pending';
  const wasRejected = request?.status === 'rejected';

  useEffect(() => {
    let active = true;

    authApi
      .getDeletionRequest()
      .then(res => {
        if (active) setRequest(res.data);
      })
      .catch(() => {
        // A failed status probe must not block a fresh request.
      });

    return () => {
      active = false;
    };
  }, []);

  const openWebsite = () => {
    Linking.openURL(deletionWebUrl()).catch(() => {
      popup.error(
        'Could not open the browser',
        'Please open the Kafiya website and use the Delete account page.',
      );
    });
  };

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
            ON THE WEBSITE
          </AppText>
          <AppText variant="h3" style={s.dangerTitle}>
            Delete from the website
          </AppText>
          <AppText variant="bodySm" tone="secondary" style={s.dangerText}>
            Account deletion is handled on the Kafiya website. Open the page,
            enter your phone or email, and submit the request there. Nothing is
            removed until an admin approves it.
          </AppText>
        </View>

        {isPending ? (
          <View style={s.pendingCard}>
            <View style={s.pendingRow}>
              <Clock3 size={18} color={theme.colors.warning} strokeWidth={2.2} />
              <AppText variant="body" style={s.pendingTitle}>
                Request under review
              </AppText>
            </View>
            <AppText variant="bodySm" tone="secondary" style={s.pendingText}>
              Submitted{request?.createdAt ? ` on ${formatWhen(request.createdAt)}` : ''}. An
              admin will approve or reject it from the website. You can keep using
              Kafiya until then.
            </AppText>
          </View>
        ) : null}

        {wasRejected && !isPending ? (
          <View style={s.rejectedCard}>
            <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
              LAST REQUEST
            </AppText>
            <AppText variant="bodySm" tone="secondary" style={s.pendingText}>
              An admin rejected your previous request
              {request?.reviewedAt ? ` on ${formatWhen(request.reviewedAt)}` : ''}.
              {request?.reviewNote ? ` Note: ${request.reviewNote}` : ''}
            </AppText>
          </View>
        ) : null}

        <View style={s.section}>
          <AppText variant="overline" tone="tertiary" style={s.sectionTitle}>
            WHAT GETS DELETED AFTER APPROVAL
          </AppText>
          <View style={s.card}>
            {REMOVED.map((item, idx) => (
              <View key={item} style={[s.row, idx === REMOVED.length - 1 && s.rowLast]}>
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
            WHAT STAYS UNTIL APPROVAL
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
              Admin accounts can&apos;t request deletion. Ask another admin to
              demote this account first, then come back here.
            </AppText>
          </View>
        ) : isPending ? (
          <AppText variant="caption" tone="tertiary" style={s.footnote}>
            Your request is waiting for admin approval. You do not need to do
            anything else.
          </AppText>
        ) : (
          <AppButton
            title="Open deletion page"
            variant="secondary"
            size="lg"
            onPress={openWebsite}
            style={s.dangerBtn}
            leftIcon={
              <ExternalLink
                size={17}
                color={theme.colors.danger}
                strokeWidth={2.2}
              />
            }
          />
        )}

        <AppText variant="caption" tone="tertiary" style={s.footnote}>
          The request is submitted on the website. Nothing is removed until an
          admin approves it.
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
  pendingCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.warningSoft,
    borderWidth: size.hairline,
    borderColor: colors.warning,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pendingTitle: {
    fontWeight: '600',
  },
  pendingText: {
    lineHeight: 19,
  },
  rejectedCard: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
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
