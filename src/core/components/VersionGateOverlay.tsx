import React from 'react';
import { Linking, Modal, View } from 'react-native';
import { Download } from 'lucide-react-native';
import { AppButton } from './button';
import { AppText } from './text';
import { useRemoteAppConfig } from '../hooks/useRemoteAppConfig';
import { makeStyles, useTheme } from '../theme';
import { APP_VERSION, compareVersions } from '../version';

const DEFAULT_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.suyukt.kafiya';

function resolveSafeStoreUrl(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (trimmed && /^(https:\/\/|market:\/\/|itms-apps:\/\/)/i.test(trimmed)) {
    return trimmed;
  }
  return DEFAULT_STORE_URL;
}

/**
 * Force-update gate driven by remote AppConfig. Older builds cannot dismiss
 * this screen; the only action is opening the store listing.
 */
export function VersionGateOverlay() {
  const { theme } = useTheme();
  const s = useStyles();
  const { data: config } = useRemoteAppConfig();

  const minimum = config?.minSupportedVersion?.trim();
  const isOutdated = Boolean(minimum) && compareVersions(APP_VERSION, minimum!) < 0;

  if (!isOutdated) {
    return null;
  }

  const storeUrl = resolveSafeStoreUrl(config?.playStoreUrl);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <View style={s.iconRing}>
            <Download size={28} color={theme.colors.onPrimary} strokeWidth={2} />
          </View>

          <AppText variant="overline" tone="gold" style={s.overline}>
            UPDATE REQUIRED
          </AppText>
          <AppText variant="h2" style={s.title}>
            A fresher brew is ready
          </AppText>
          <AppText variant="bodySm" tone="secondary" style={s.message}>
            This version of Kafiya is no longer supported. Update to version{' '}
            {config?.latestVersion || minimum} to keep brewing.
          </AppText>

          <AppButton
            title="Update on Play Store"
            variant="gold"
            size="lg"
            onPress={() => {
              Linking.openURL(storeUrl).catch(() => {});
            }}
            style={s.button}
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
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  overline: {
    marginBottom: spacing.xs,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  button: {
    alignSelf: 'stretch',
  },
}));
