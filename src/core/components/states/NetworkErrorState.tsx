import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Check, Coffee, RefreshCw, ServerCrash, WifiOff } from 'lucide-react-native';
import { ApiError } from '../../api/client';
import { AppButton, AppText, makeStyles, useTheme } from '../../theme';

type FailureKind = 'offline' | 'server' | 'unknown';

export type NetworkErrorStateProps = {
  /** The caught error — an `ApiError` is inspected to pick the right copy. */
  error?: unknown;
  /** Retry handler. When given, an automatic retry countdown runs too. */
  onRetry?: () => void;
  isRetrying?: boolean;
  /** Inline version for a section inside a screen (search, a list). */
  compact?: boolean;
  /** Optional escape hatch, e.g. "Go back" on a detail screen. */
  onBack?: () => void;
  title?: string;
  message?: string;
  /** 0 disables the automatic retry. */
  autoRetrySeconds?: number;
};

const RING_SIZE = 132;
const RING_STROKE = 3;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function classify(error: unknown): FailureKind {
  if (!(error instanceof ApiError)) return 'unknown';
  if (error.status === null) return 'offline';
  if (error.status >= 500) return 'server';
  return 'unknown';
}

const COPY: Record<
  FailureKind,
  { overline: string; title: string; message: string }
> = {
  offline: {
    overline: 'CONNECTION LOST',
    title: "Couldn't reach the bar",
    message:
      'We lost the signal to the Kafiya kitchen. Nothing is broken — your brews, collections and the timer all keep working.',
  },
  server: {
    overline: 'KITCHEN IS BUSY',
    title: 'The bar is taking a moment',
    message:
      'Our servers are catching their breath. Give it a few seconds and the taps will flow again.',
  },
  unknown: {
    overline: 'SOMETHING SPILLED',
    title: "This cup didn't pour",
    message: 'That request came back with an unexpected answer. Try once more, it usually settles.',
  },
};

/**
 * The single "we can't talk to the backend right now" screen.
 *
 * Deliberately reassuring rather than alarming: it names the failure, keeps the
 * brand voice, shows how long until the next automatic retry as an SVG ring,
 * and reminds the user that offline features are unaffected.
 */
export function NetworkErrorState({
  error,
  onRetry,
  isRetrying = false,
  compact = false,
  onBack,
  title,
  message,
  autoRetrySeconds = 8,
}: NetworkErrorStateProps) {
  const { theme } = useTheme();
  const s = useStyles();
  const kind = useMemo(() => classify(error), [error]);
  const copy = COPY[kind];

  const resolvedTitle = title ?? copy.title;
  const resolvedMessage = message ?? copy.message;

  const [secondsLeft, setSecondsLeft] = useState(autoRetrySeconds);
  const retryRef = useRef(onRetry);
  retryRef.current = onRetry;

  // Restart the countdown whenever a new failure arrives.
  useEffect(() => {
    setSecondsLeft(autoRetrySeconds);
  }, [autoRetrySeconds, error]);

  useEffect(() => {
    if (!onRetry || autoRetrySeconds <= 0 || isRetrying) return undefined;

    const id = setInterval(() => {
      setSecondsLeft(current => {
        if (current > 1) return current - 1;
        retryRef.current?.();
        return autoRetrySeconds;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [autoRetrySeconds, isRetrying, onRetry]);

  // Slow breathing halo behind the icon — native driver, no layout work.
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  const haloStyle = {
    opacity: breathe.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.6] }),
    transform: [
      { scale: breathe.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) },
    ],
  };

  const RingIcon = kind === 'offline' ? WifiOff : kind === 'server' ? ServerCrash : Coffee;
  const ringSize = compact ? 76 : RING_SIZE;
  const scale = ringSize / RING_SIZE;
  const progress =
    autoRetrySeconds > 0 && !isRetrying
      ? Math.max(0, Math.min(1, secondsLeft / autoRetrySeconds))
      : 1;

  const countdownLabel = !onRetry
    ? null
    : isRetrying
    ? 'Reconnecting…'
    : autoRetrySeconds > 0
    ? `Trying again automatically in ${secondsLeft}s`
    : 'Pull down or tap retry';

  const ring = (
    <View style={[s.ringWrap, { width: ringSize, height: ringSize }]}>
      <Animated.View
        style={[s.halo, { width: ringSize, height: ringSize, borderRadius: ringSize / 2 }, haloStyle]}
      />
      <Svg width={ringSize} height={ringSize}>
        <Circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={(ringSize - RING_STROKE) / 2}
          stroke={theme.colors.border}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        <Circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={(ringSize - RING_STROKE) / 2}
          stroke={theme.colors.accent}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
          fill="none"
          transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
        />
      </Svg>
      <View style={s.iconAbs}>
        <RingIcon
          size={compact ? 20 : 34}
          color={theme.colors.accent}
          strokeWidth={compact ? 2 : 1.7}
        />
      </View>
      {/* keeps the unused `scale` honest for future size tweaks */}
      <View style={{ width: scale * 0, height: 0 }} />
    </View>
  );

  if (compact) {
    return (
      <View style={s.compactWrap}>
        {ring}
        <View style={s.compactBody}>
          <AppText variant="body" style={s.compactTitle}>
            {resolvedTitle}
          </AppText>
          <AppText variant="caption" tone="tertiary" style={s.compactMessage}>
            {resolvedMessage}
          </AppText>
          {countdownLabel ? (
            <AppText variant="caption" tone="accent" style={s.compactCountdown}>
              {countdownLabel}
            </AppText>
          ) : null}
          <View style={s.compactActions}>
            {onRetry ? (
              <AppButton
                title="Try again"
                variant="gold"
                size="sm"
                loading={isRetrying}
                onPress={onRetry}
                leftIcon={
                  !isRetrying ? (
                    <RefreshCw size={14} color={theme.colors.onPrimary} strokeWidth={2.4} />
                  ) : undefined
                }
              />
            ) : null}
            {onBack ? (
              <AppButton title="Go back" variant="ghost" size="sm" onPress={onBack} />
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={s.wrap}>
      <View style={s.card}>
        {ring}

        <AppText variant="overline" tone="gold" style={s.overline}>
          {copy.overline}
        </AppText>
        <AppText variant="h2" style={s.title}>
          {resolvedTitle}
        </AppText>
        <AppText variant="bodySm" tone="secondary" style={s.message}>
          {resolvedMessage}
        </AppText>

        <View style={s.offlineRow}>
          <View style={s.offlineChip}>
            <Check size={12} color={theme.colors.success} strokeWidth={3} />
            <AppText variant="caption" tone="secondary">
              Brew timer works
            </AppText>
          </View>
          <View style={s.offlineChip}>
            <Check size={12} color={theme.colors.success} strokeWidth={3} />
            <AppText variant="caption" tone="secondary">
              Saved brews stay
            </AppText>
          </View>
        </View>

        {onRetry ? (
          <AppButton
            title="Try again"
            variant="gold"
            size="lg"
            loading={isRetrying}
            onPress={onRetry}
            style={s.cta}
            leftIcon={
              !isRetrying ? (
                <RefreshCw size={17} color={theme.colors.onPrimary} strokeWidth={2.4} />
              ) : undefined
            }
          />
        ) : null}

        {onBack ? (
          <AppButton title="Go back" variant="ghost" size="sm" onPress={onBack} style={s.backBtn} />
        ) : null}

        {countdownLabel ? (
          <AppText variant="caption" tone="tertiary" style={s.countdown}>
            {countdownLabel}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing['2xl'],
  },
  card: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing['2xl'],
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.md,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.accentSoft,
  },
  iconAbs: {
    ...({ position: 'absolute' } as const),
    alignItems: 'center',
    justifyContent: 'center',
  },
  overline: {
    letterSpacing: 1.6,
    marginBottom: spacing.xs,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  offlineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  offlineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  cta: {
    width: '100%',
    marginTop: spacing.xl,
  },
  backBtn: {
    marginTop: spacing.sm,
  },
  countdown: {
    marginTop: spacing.md,
  },
  compactWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.sm,
  },
  compactBody: {
    flex: 1,
  },
  compactTitle: {
    fontWeight: '600',
  },
  compactMessage: {
    marginTop: 2,
    lineHeight: 16,
  },
  compactCountdown: {
    marginTop: spacing.xs,
  },
  compactActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
}));
