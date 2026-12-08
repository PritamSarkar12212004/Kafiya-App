import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { FallbackProps } from 'react-error-boundary';
import { AlertTriangle, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react-native';
import { AppText, makeStyles, useTheme } from '../../theme';
import { AppButton } from '../button';

/**
 * Themed fallback screen rendered by `AppErrorBoundary` when a React tree
 * error occurs. Offers a one-tap recovery action and collapsible error details.
 */
const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const { theme } = useTheme();
  const s = useStyles();
  const [showDetails, setShowDetails] = useState(false);

  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : 'An unexpected rendering error occurred.';

  return (
    <View style={s.container}>
      <View style={s.card}>
        <View style={s.iconWrap}>
          <AlertTriangle size={28} color={theme.colors.danger} strokeWidth={2} />
        </View>

        <AppText variant="overline" tone="gold">
          KAFIYA RECOVERY
        </AppText>
        <AppText variant="h2" style={s.title}>
          Something went wrong
        </AppText>
        <AppText variant="bodySm" tone="secondary" style={s.subtitle}>
          An unexpected error interrupted this screen. Tap below to reload cleanly.
        </AppText>

        <AppButton
          title="Try Again"
          variant="primary"
          size="md"
          onPress={resetErrorBoundary}
          style={s.retryBtn}
          leftIcon={
            <RotateCcw size={16} color={theme.colors.onPrimary} strokeWidth={2.2} />
          }
        />

        <Pressable
          onPress={() => setShowDetails((v) => !v)}
          accessibilityRole="button"
          style={s.detailsToggle}>
          <AppText variant="caption" tone="tertiary">
            {showDetails ? 'Hide details' : 'View error details'}
          </AppText>
          {showDetails ? (
            <ChevronUp size={14} color={theme.colors.textTertiary} />
          ) : (
            <ChevronDown size={14} color={theme.colors.textTertiary} />
          )}
        </Pressable>

        {showDetails ? (
          <ScrollView style={s.detailsBox} nestedScrollEnabled>
            <AppText variant="caption" tone="danger">
              {errorMessage}
            </AppText>
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
};

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing['2xl'],
    alignItems: 'center',
    ...shadow.md,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  retryBtn: {
    width: '100%',
  },
  detailsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.lg,
    paddingVertical: spacing.xs,
  },
  detailsBox: {
    width: '100%',
    maxHeight: 120,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
}));

export default ErrorFallback;
