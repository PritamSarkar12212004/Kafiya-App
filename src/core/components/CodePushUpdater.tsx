import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  AppState,
  Easing,
  Modal,
  View,
} from 'react-native';
import codePush, {
  type DownloadProgress,
} from '@revopush/react-native-code-push';
import { CloudDownload, RefreshCw, Rocket, RotateCw } from 'lucide-react-native';
import { AppButton } from './button';
import { AppText } from './text';
import { makeStyles, useTheme } from '../theme';

type UpdatePhase = 'hidden' | 'downloading' | 'installing' | 'ready';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Revopush OTA updater sheet themed with Kafiya's Barrista design tokens.
 * Syncs silently on launch & foreground resume (skipped in __DEV__).
 */
export function CodePushUpdater() {
  const { theme } = useTheme();
  const s = useStyles();

  const [phase, setPhase] = useState<UpdatePhase>('hidden');
  const [receivedBytes, setReceivedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [isRestarting, setIsRestarting] = useState(false);
  const isSyncingRef = useRef(false);
  const lastCheckedAtRef = useRef(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (phase === 'hidden') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [phase, pulseAnim]);

  const runSync = useCallback(async (force = false) => {
    if (__DEV__ || isSyncingRef.current) return;
    const now = Date.now();
    // Avoid hammering CodePush on every brief notification shade pull / app switch.
    if (!force && now - lastCheckedAtRef.current < 10 * 60 * 1000) return;
    isSyncingRef.current = true;
    lastCheckedAtRef.current = now;
    try {
      const pending = await codePush.getUpdateMetadata(
        codePush.UpdateState.PENDING,
      );
      if (pending) {
        setPhase('ready');
        return;
      }

      await codePush.sync(
        {
          installMode: codePush.InstallMode.ON_NEXT_RESTART,
          mandatoryInstallMode: codePush.InstallMode.ON_NEXT_RESTART,
        },
        (status) => {
          switch (status) {
            case codePush.SyncStatus.DOWNLOADING_PACKAGE:
              setPhase('downloading');
              break;
            case codePush.SyncStatus.INSTALLING_UPDATE:
              setPhase('installing');
              break;
            case codePush.SyncStatus.UPDATE_INSTALLED:
              setPhase('ready');
              break;
            case codePush.SyncStatus.UP_TO_DATE:
            case codePush.SyncStatus.UPDATE_IGNORED:
            case codePush.SyncStatus.UNKNOWN_ERROR:
              setPhase((prev) => (prev === 'ready' ? 'ready' : 'hidden'));
              break;
            default:
              break;
          }
        },
        (progress: DownloadProgress) => {
          setReceivedBytes(progress.receivedBytes || 0);
          setTotalBytes(progress.totalBytes || 0);
        },
      );
    } catch {
      setPhase((prev) => (prev === 'ready' ? 'ready' : 'hidden'));
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  useEffect(() => {
    runSync(true).catch(() => {});
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        runSync(false).catch(() => {});
      }
    });
    return () => sub.remove();
  }, [runSync]);

  const handleRestart = useCallback(() => {
    if (isRestarting) return;
    setIsRestarting(true);
    codePush.restartApp(false);
  }, [isRestarting]);

  if (phase === 'hidden') {
    return null;
  }

  const progressPct =
    phase === 'installing' || phase === 'ready'
      ? 100
      : totalBytes > 0
      ? Math.min(100, Math.round((receivedBytes / totalBytes) * 100))
      : 0;

  const isReady = phase === 'ready';
  const isInstalling = phase === 'installing';

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}>
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.topSection}>
            <View
              style={[
                s.statusPill,
                isReady ? s.statusPillReady : s.statusPillInfo,
              ]}>
              <View
                style={[
                  s.statusDot,
                  {
                    backgroundColor: isReady
                      ? theme.colors.success
                      : theme.colors.accent,
                  },
                ]}
              />
              <AppText
                variant="overline"
                tone={isReady ? 'success' : 'gold'}
                style={s.statusText}>
                {isReady
                  ? 'UPDATE INSTALLED'
                  : isInstalling
                  ? 'INSTALLING UPDATE'
                  : 'NEW UPDATE AVAILABLE'}
              </AppText>
            </View>

            <Animated.View
              style={[
                s.iconRing,
                isReady ? s.iconRingReady : s.iconRingInfo,
                { transform: [{ scale: pulseAnim }] },
              ]}>
              <View
                style={[
                  s.iconInner,
                  isReady ? s.iconInnerReady : s.iconInnerInfo,
                ]}>
                {isReady ? (
                  <Rocket size={30} color={theme.colors.onPrimary} strokeWidth={2} />
                ) : isInstalling ? (
                  <RefreshCw size={30} color={theme.colors.onPrimary} strokeWidth={2} />
                ) : (
                  <CloudDownload size={30} color={theme.colors.onPrimary} strokeWidth={2} />
                )}
              </View>
            </Animated.View>

            <AppText variant="h2" style={s.title}>
              {isReady
                ? 'Update Ready to Apply'
                : isInstalling
                ? 'Preparing Kafiya...'
                : 'Downloading Update'}
            </AppText>
            <AppText variant="bodySm" tone="secondary" style={s.subtitle}>
              {isReady
                ? 'Fresh improvements are ready. Restart Kafiya now to apply the latest release.'
                : isInstalling
                ? 'Almost done! Applying the latest update package.'
                : 'A new update is available for Kafiya. Please wait while we download it.'}
            </AppText>
          </View>

          {!isReady ? (
            <View style={s.progressBox}>
              <View style={s.progressHeader}>
                <View style={s.progressLabelRow}>
                  <ActivityIndicator size="small" color={theme.colors.accent} />
                  <AppText variant="label" tone="secondary">
                    {isInstalling ? 'Installing...' : 'Downloading...'}
                  </AppText>
                </View>
                <AppText variant="labelStrong" tone="accent">
                  {progressPct}%
                </AppText>
              </View>

              <View style={s.progressTrack}>
                <View style={[s.progressFill, { width: `${progressPct}%` }]} />
              </View>

              {totalBytes > 0 ? (
                <AppText variant="caption" tone="tertiary" style={s.bytesText}>
                  {formatBytes(receivedBytes)} / {formatBytes(totalBytes)}
                </AppText>
              ) : null}
            </View>
          ) : (
            <AppButton
              title="Restart App Now"
              variant="gold"
              size="lg"
              loading={isRestarting}
              onPress={handleRestart}
              style={s.restartBtn}
              leftIcon={
                <RotateCw
                  size={18}
                  color={theme.colors.onPrimary}
                  strokeWidth={2.2}
                />
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    minHeight: 380,
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['3xl'],
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.lg,
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    borderWidth: size.hairline,
    marginBottom: spacing.xl,
    gap: 6,
  },
  statusPillInfo: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  statusPillReady: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  statusText: {
    fontSize: 10,
    lineHeight: 13,
  },
  iconRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  iconRingInfo: {
    backgroundColor: colors.accentSoft,
  },
  iconRingReady: {
    backgroundColor: colors.successSoft,
  },
  iconInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInnerInfo: {
    backgroundColor: colors.accent,
  },
  iconInnerReady: {
    backgroundColor: colors.success,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xl,
  },
  progressBox: {
    width: '100%',
    backgroundColor: colors.surfaceSunken,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: size.hairline,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  bytesText: {
    textAlign: 'right',
  },
  restartBtn: {
    width: '100%',
  },
}));
