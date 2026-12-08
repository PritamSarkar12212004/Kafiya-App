import React from 'react';
import { Modal, View } from 'react-native';
import { RefreshCw, Wrench } from 'lucide-react-native';
import { AppButton } from './button';
import { AppText } from './text';
import { useRemoteAppConfig } from '../hooks/useRemoteAppConfig';
import { makeStyles, useTheme } from '../theme';

/**
 * Full-screen non-dismissible maintenance modal driven by remote AppConfig
 * (updated in real time via Socket.IO `app:config_updated` or manual refetch).
 */
export function MaintenanceOverlay() {
  const { theme } = useTheme();
  const s = useStyles();
  const { data: config, isFetching, refetch } = useRemoteAppConfig();

  const isMaintenance = Boolean(config?.maintenanceMode);

  if (!isMaintenance) {
    return null;
  }

  return (
    <Modal
      visible={isMaintenance}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <View style={s.iconRing}>
            <View style={s.iconInner}>
              <Wrench size={30} color={theme.colors.onPrimary} strokeWidth={2} />
            </View>
          </View>

          <View style={s.statusPill}>
            <View style={s.statusDot} />
            <AppText variant="overline" tone="gold" style={s.statusText}>
              SCHEDULED MAINTENANCE
            </AppText>
          </View>

          <AppText variant="h2" style={s.title}>
            We’ll Be Right Back
          </AppText>

          <AppText variant="bodySm" tone="secondary" style={s.message}>
            {config?.maintenanceMessage ||
              'We are upgrading Kafiya Barista with fresh improvements. Please check back in a few minutes.'}
          </AppText>

          <AppButton
            title={isFetching ? 'Checking Status...' : 'Check Status Again'}
            variant="gold"
            size="lg"
            loading={isFetching}
            onPress={() => {
              refetch();
            }}
            style={s.retryBtn}
            leftIcon={
              !isFetching ? (
                <RefreshCw size={18} color={theme.colors.onPrimary} strokeWidth={2.2} />
              ) : undefined
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius['2xl'],
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['3xl'],
    alignItems: 'center',
    borderWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.lg,
  },
  iconRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  iconInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: size.hairline,
    borderColor: colors.accent,
    marginBottom: spacing.md,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  statusText: {
    fontSize: 10,
    lineHeight: 13,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing['2xl'],
  },
  retryBtn: {
    width: '100%',
  },
}));
