import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import {
  Coffee,
  RefreshCw,
  ServerCrash,
  ShieldCheck,
  WifiOff,
} from 'lucide-react-native';
import { ApiError } from '../../api/client';
import { AppButton, AppText, makeStyles, useTheme } from '../../theme';

type FailureKind = 'offline' | 'server' | 'unknown';

export type NetworkErrorStateProps = {
  error?: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
  onBack?: () => void;
  title?: string;
  message?: string;
  autoRetrySeconds?: number;
  detail?: string;
  showAssurance?: boolean;
  /** Extra outer spacing overrides (e.g. when embedded in a padded screen). */
  style?: StyleProp<ViewStyle>;
};

const STROKE = 2.5;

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
    overline: 'No connection',
    title: "Couldn't reach the bar",
    message:
      'The signal to the Kafiya Barista dropped. Nothing is lost — your brews, collections and the timer all keep working.',
  },
  server: {
    overline: 'Bar is busy',
    title: 'The bar is taking a moment',
    message:
      'Our servers are catching their breath. Give it a few seconds and the taps will flow again.',
  },
  unknown: {
    overline: 'Something spilled',
    title: "This cup didn't pour",
    message:
      'That request came back with an unexpected answer. Try once more — it usually settles.',
  },
};

const ICONS = {
  offline: WifiOff,
  server: ServerCrash,
  unknown: Coffee,
} as const;

export function NetworkErrorState({
  error,
  onRetry,
  isRetrying = false,
  compact = false,
  onBack,
  title,
  message,
  autoRetrySeconds = 8,
  detail,
  showAssurance = true,
  style,
}: NetworkErrorStateProps) {
  const { theme } = useTheme();
  const s = useStyles();
  const kind = useMemo(() => classify(error), [error]);
  const copy = COPY[kind];

  const resolvedTitle = title ?? copy.title;
  const resolvedMessage = message ?? copy.message;

  const detailText = useMemo(() => {
    if (detail) return detail;
    if (kind !== 'offline' && error instanceof Error && error.message) {
      const raw = error.message.trim();
      return raw.length > 140 ? `${raw.slice(0, 137)}…` : raw;
    }
    return null;
  }, [detail, error, kind]);

  const [secondsLeft, setSecondsLeft] = useState(autoRetrySeconds);
  const retryRef = useRef(onRetry);
  retryRef.current = onRetry;

  useEffect(() => {
    setSecondsLeft(autoRetrySeconds);
  }, [autoRetrySeconds, error]);

  useEffect(() => {
    if (!onRetry || autoRetrySeconds <= 0 || isRetrying) return undefined;

    const id = setInterval(() => {
      setSecondsLeft(current => (current > 0 ? current - 1 : 0));
    }, 1000);

    return () => clearInterval(id);
  }, [autoRetrySeconds, isRetrying, onRetry]);

  useEffect(() => {
    if (!onRetry || autoRetrySeconds <= 0 || isRetrying) return;
    if (secondsLeft === 0) {
      setSecondsLeft(autoRetrySeconds);
      retryRef.current?.();
    }
  }, [secondsLeft, autoRetrySeconds, isRetrying, onRetry]);

  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 460,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (isRetrying) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathe, isRetrying]);

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isRetrying) {
      pulse.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isRetrying, pulse]);

  const enterStyle = {
    opacity: enter,
    transform: [
      {
        translateY: enter.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
    ],
  };

  const haloStyle = {
    opacity: breathe.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
    transform: [
      {
        scale: breathe.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.12],
        }),
      },
    ],
  };

  const progress =
    autoRetrySeconds > 0 && !isRetrying
      ? Math.max(0, Math.min(1, secondsLeft / autoRetrySeconds))
      : 1;

  const countdownLabel = !onRetry
    ? null
    : isRetrying
    ? 'Reconnecting…'
    : autoRetrySeconds > 0
    ? `Retrying automatically in ${secondsLeft}s`
    : 'Tap retry when you’re ready';

  const Icon = ICONS[kind];

  const tile = compact ? 48 : 76;
  const ring = tile + (compact ? 18 : 30);
  const ringR = (ring - STROKE) / 2;
  const circumference = 2 * Math.PI * ringR;

  const assuranceLines = [
    'Brew timer keeps running',
    'Saved brews stay available',
  ];

  const footerDotOpacity = isRetrying
    ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] })
    : 1;

  const iconStack = (
    <View style={[s.tileWrap, { width: ring, height: ring }]}>
      <Animated.View
        style={[
          s.halo,
          { width: ring, height: ring, borderRadius: ring / 2 },
          isRetrying
            ? {
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.55, 1],
                }),
                transform: [
                  {
                    scale: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.05],
                    }),
                  },
                ],
              }
            : haloStyle,
        ]}
      />
      <Svg width={ring} height={ring} style={s.ringSvg}>
        <Circle
          cx={ring / 2}
          cy={ring / 2}
          r={ringR}
          stroke={theme.colors.border}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={ring / 2}
          cy={ring / 2}
          r={ringR}
          stroke={theme.colors.accent}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - progress)}
          fill="none"
          transform={`rotate(-90 ${ring / 2} ${ring / 2})`}
        />
      </Svg>
      <View
        style={[
          s.tile,
          compact ? s.tileCompact : s.tileRegular,
          { width: tile, height: tile },
        ]}
      >
        <Icon
          size={compact ? 20 : 30}
          color={theme.colors.accent}
          strokeWidth={1.8}
        />
      </View>
    </View>
  );

  const badge = (
    <View style={s.badge}>
      <View
        style={[
          s.badgeDot,
          {
            backgroundColor:
              kind === 'server' ? theme.colors.warning : theme.colors.danger,
          },
        ]}
      />
      <AppText variant="overline" tone="secondary" style={s.badgeText}>
        {copy.overline}
      </AppText>
    </View>
  );

  const actions = (
    <>
      {onRetry ? (
        <AppButton
          title="Try again"
          variant={compact ? 'secondary' : 'primary'}
          size={compact ? 'sm' : 'lg'}
          loading={isRetrying}
          onPress={onRetry}
          style={compact ? undefined : s.cta}
          leftIcon={
            !isRetrying ? (
              <RefreshCw
                size={compact ? 13 : 16}
                color={compact ? theme.colors.text : theme.colors.onPrimary}
                strokeWidth={2.4}
              />
            ) : undefined
          }
        />
      ) : null}
      {onBack ? (
        <AppButton
          title="Go back"
          variant="ghost"
          size={compact ? 'sm' : 'md'}
          onPress={onBack}
          style={compact ? undefined : s.backBtn}
        />
      ) : null}
    </>
  );

  if (compact) {
    return (
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[s.compactWrap, enterStyle, style]}
      >
        {iconStack}
        <View style={s.compactBody}>
          <AppText variant="title" style={s.compactTitle}>
            {resolvedTitle}
          </AppText>
          <AppText variant="caption" tone="tertiary" style={s.compactMessage}>
            {resolvedMessage}
          </AppText>
          <View style={s.compactActions}>{actions}</View>
          {countdownLabel ? (
            <AppText
              variant="caption"
              tone="tertiary"
              style={s.compactCountdown}
            >
              {countdownLabel}
            </AppText>
          ) : null}
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={s.wrap}>
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[s.content, enterStyle, style]}
      >
        {iconStack}
        {badge}

        <AppText variant="h1" style={s.title}>
          {resolvedTitle}
        </AppText>
        <AppText variant="bodySm" tone="secondary" style={s.message}>
          {resolvedMessage}
        </AppText>

        {detailText ? (
          <View style={s.detailBox}>
            <AppText
              variant="mono"
              tone="tertiary"
              numberOfLines={3}
              style={s.detailText}
            >
              {detailText}
            </AppText>
          </View>
        ) : null}

        {showAssurance ? (
          <View style={s.assurance}>
            {assuranceLines.map((line, index) => (
              <View
                key={line}
                style={[s.assuranceRow, index > 0 && s.assuranceDivider]}
              >
                <View style={s.assuranceIcon}>
                  <ShieldCheck
                    size={13}
                    color={theme.colors.success}
                    strokeWidth={2.4}
                  />
                </View>
                <AppText
                  variant="caption"
                  tone="secondary"
                  style={s.assuranceLabel}
                >
                  {line}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}

        <View style={s.actions}>{actions}</View>

        {countdownLabel ? (
          <View style={s.footer}>
            <Animated.View style={[s.footerDot, { opacity: footerDotOpacity }]} />
            <AppText variant="caption" tone="tertiary">
              {countdownLabel}
            </AppText>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['3xl'],
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },

  /* — icon — */
  tileWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.accentSoft,
  },
  ringSvg: {
    position: 'absolute',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: size.border,
    borderColor: colors.border,
    ...shadow.sm,
  },
  tileRegular: {
    borderRadius: 26,
  },
  tileCompact: {
    borderRadius: 16,
  },

  /* — badge — */
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  badgeDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
  },
  badgeText: {
    letterSpacing: 1.2,
  },

  /* — copy — */
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 320,
  },
  detailBox: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
    maxWidth: 320,
  },
  detailText: {
    textAlign: 'center',
  },

  /* — reassurance — */
  assurance: {
    width: '100%',
    marginTop: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  assuranceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  assuranceDivider: {
    borderTopWidth: size.hairline,
    borderTopColor: colors.border,
  },
  assuranceIcon: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.successSoft,
  },
  assuranceLabel: {
    flex: 1,
  },

  /* — actions — */
  actions: {
    width: '100%',
    alignItems: 'stretch',
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  cta: {
    width: '100%',
  },
  backBtn: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  footerDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },

  /* — compact — */
  compactWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
    ...shadow.sm,
  },
  compactBody: {
    flex: 1,
  },
  compactTitle: {
    letterSpacing: -0.2,
  },
  compactMessage: {
    marginTop: 3,
    lineHeight: 17,
  },
  compactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  compactCountdown: {
    marginTop: spacing.sm,
  },
}));
