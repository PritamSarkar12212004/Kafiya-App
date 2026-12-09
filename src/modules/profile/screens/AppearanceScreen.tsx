import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Check, Monitor, Moon, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../core/components';
import { useT } from '../../../core/i18n/translations';
import {
  darkTheme,
  lightTheme,
  useTheme,
  type Theme,
  type ThemeMode,
} from '../../../core/theme';

const OPTIONS: {
  mode: ThemeMode;
  label: string;
  hint: string;
  Icon: typeof Sun;
}[] = [
  {
    mode: 'light',
    label: 'Light',
    hint: 'Warm ivory, daylight reading',
    Icon: Sun,
  },
  {
    mode: 'dark',
    label: 'Dark',
    hint: 'Espresso canvas, low light',
    Icon: Moon,
  },
  {
    mode: 'system',
    label: 'System',
    hint: 'Follow the phone setting',
    Icon: Monitor,
  },
];

type RevealState = {
  x: number;
  y: number;
  radius: number;
  targetMode: ThemeMode;
  targetTheme: Theme;
  width: number;
  height: number;
};

type AppearanceViewProps = {
  theme: Theme;
  activeMode: ThemeMode;
  topInset: number;
  bottomInset: number;
  titleText: string;
  sectionText: string;
  isOverlay?: boolean;
  onBack?: () => void;
  onSelect?: (mode: ThemeMode, event: GestureResponderEvent) => void;
};

const AppearanceView = React.memo(function AppearanceView({
  theme,
  activeMode,
  topInset,
  bottomInset,
  titleText,
  sectionText,
  isOverlay = false,
  onBack,
  onSelect,
}: AppearanceViewProps) {
  const { colors, spacing, radius, size, shadow } = theme;

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <View
        style={{
          paddingTop: topInset,
          backgroundColor: colors.surface,
          borderBottomWidth: size.hairline,
          borderBottomColor: colors.border,
          paddingHorizontal: spacing.lg,
        }}
      >
        <View style={[styles.headerRow, { height: size.header }]}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backBtn,
              {
                width: size.controlSm,
                height: size.controlSm,
                borderRadius: radius.pill,
                backgroundColor: colors.surfaceSunken,
                borderWidth: size.hairline,
                borderColor: colors.border,
              },
              pressed && theme.styles.cardPressed,
            ]}
          >
            <ArrowLeft size={18} color={colors.text} strokeWidth={2.2} />
          </Pressable>
          <AppText variant="title" style={{ color: colors.text }}>
            {titleText}
          </AppText>
          <View style={{ width: size.controlSm }} />
        </View>
      </View>

      <ScrollView
        scrollEnabled={!isOverlay}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.xl,
          paddingBottom: spacing['3xl'] + bottomInset,
        }}
        showsVerticalScrollIndicator={false}
      >
        <AppText
          variant="overline"
          style={{
            color: colors.textTertiary,
            marginBottom: spacing.sm,
            paddingHorizontal: spacing.xs,
          }}
        >
          {sectionText}
        </AppText>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              borderWidth: size.hairline,
              borderColor: colors.border,
              ...(Platform.OS === 'ios' ? shadow.sm : {}),
            },
          ]}
        >
          {OPTIONS.map(({ mode: value, label, hint, Icon }, idx) => {
            const active = value === activeMode;
            const isLast = idx === OPTIONS.length - 1;
            return (
              <Pressable
                key={value}
                onPress={event => onSelect?.(value, event)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md + 2,
                    gap: spacing.md,
                    borderBottomWidth: isLast ? 0 : size.hairline,
                    borderBottomColor: colors.border,
                  },
                  pressed && theme.styles.cardPressed,
                ]}
              >
                <View
                  style={[
                    styles.iconWrap,
                    {
                      borderRadius: radius.md,
                      backgroundColor: active
                        ? colors.accentSoft
                        : colors.surfaceSunken,
                      borderWidth: size.hairline,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Icon
                    size={17}
                    color={active ? colors.accent : colors.textSecondary}
                    strokeWidth={2}
                  />
                </View>
                <View style={styles.rowText}>
                  <AppText
                    variant="body"
                    style={{
                      color: active ? colors.accent : colors.text,
                      fontWeight: active ? '600' : '400',
                    }}
                  >
                    {label}
                  </AppText>
                  <AppText
                    variant="caption"
                    style={{ color: colors.textTertiary }}
                  >
                    {hint}
                  </AppText>
                </View>
                {active ? (
                  <View
                    style={[
                      styles.checkCircle,
                      {
                        borderRadius: radius.pill,
                        backgroundColor: colors.accent,
                      },
                    ]}
                  >
                    <Check
                      size={14}
                      color={colors.onPrimary}
                      strokeWidth={2.5}
                    />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <AppText
          variant="caption"
          style={{
            color: colors.textTertiary,
            marginTop: spacing.md,
            paddingHorizontal: spacing.xs,
            lineHeight: 18,
          }}
        >
          Your choice is saved on this device and applies to every screen.
        </AppText>
      </ScrollView>
    </View>
  );
});

/**
 * Sub-screen of Profile → Appearance with a 60fps GPU-accelerated Telegram-style
 * circular clip-mask reveal (scale + inverse-scale on native driver, exact container
 * coordinates, and 2-frame handoff to eliminate any flicker).
 */
export default function AppearanceScreen() {
  const navigation = useNavigation<any>();
  const { top, bottom } = useSafeAreaInsets();
  const systemScheme = useColorScheme();
  const { theme, mode, resolvedMode, setMode } = useTheme();
  const t = useT();

  const rootRef = useRef<React.ComponentRef<typeof View>>(null);
  const [reveal, setReveal] = useState<RevealState | null>(null);
  const progress = useRef(new Animated.Value(0.04)).current;
  const invProgress = useMemo(() => Animated.divide(1, progress), [progress]);
  const isAnimatingRef = useRef(false);

  const startReveal = useCallback(
    (
      nextMode: ThemeMode,
      targetTheme: Theme,
      x: number,
      y: number,
      width: number,
      height: number,
    ) => {
      const radius = Math.ceil(
        Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 28,
      );

      isAnimatingRef.current = true;
      progress.stopAnimation();
      progress.setValue(0.04);

      setReveal({
        x,
        y,
        radius,
        targetMode: nextMode,
        targetTheme,
        width,
        height,
      });

      StatusBar.setBarStyle(targetTheme.statusBarStyle, true);
      if (Platform.OS === 'android') {
        navigation.setOptions({
          navigationBarColor: targetTheme.colors.background,
        });
      }

      // Wait one frame for the overlay layer to mount before running the 60fps sweep.
      requestAnimationFrame(() => {
        Animated.timing(progress, {
          toValue: 1,
          duration: 620,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          setMode(nextMode, { silent: true });
          // Keep overlay mounted for 2 frames while base layer paints new theme (zero flash).
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setReveal(null);
              isAnimatingRef.current = false;
            });
          });
        });
      });
    },
    [navigation, progress, setMode],
  );

  const handleSelectMode = useCallback(
    (nextMode: ThemeMode, event: GestureResponderEvent) => {
      if (isAnimatingRef.current) return;

      const nextResolved =
        nextMode === 'system'
          ? systemScheme === 'dark'
            ? 'dark'
            : 'light'
          : nextMode;

      if (nextResolved === resolvedMode) {
        setMode(nextMode, { silent: true });
        return;
      }

      const targetTheme = nextResolved === 'dark' ? darkTheme : lightTheme;
      const tapX = event.nativeEvent.pageX;
      const tapY = event.nativeEvent.pageY;

      if (rootRef.current?.measureInWindow) {
        rootRef.current.measureInWindow(
          (rx: number, ry: number, rw: number, rh: number) => {
            const fallback = Dimensions.get('window');
            const width = rw > 0 ? rw : fallback.width;
            const height = rh > 0 ? rh : fallback.height;
            const localX = typeof tapX === 'number' ? tapX - rx : width * 0.5;
            const localY = typeof tapY === 'number' ? tapY - ry : height * 0.35;
            startReveal(nextMode, targetTheme, localX, localY, width, height);
          },
        );
      } else {
        const { width, height } = Dimensions.get('window');
        startReveal(
          nextMode,
          targetTheme,
          tapX ?? width * 0.5,
          tapY ?? height * 0.35,
          width,
          height,
        );
      }
    },
    [resolvedMode, setMode, startReveal, systemScheme],
  );

  return (
    <View
      ref={rootRef}
      collapsable={false}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <AppearanceView
        theme={theme}
        activeMode={mode}
        topInset={top}
        bottomInset={bottom}
        titleText={t.appearance}
        sectionText={t.themeMode}
        onBack={() => navigation.goBack()}
        onSelect={handleSelectMode}
      />

      {/* 60fps GPU Circular Clip-Mask Layer: Real components in the NEW theme */}
      {reveal ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              styles.maskCircle,
              {
                width: reveal.radius * 2,
                height: reveal.radius * 2,
                borderRadius: reveal.radius,
                left: reveal.x - reveal.radius,
                top: reveal.y - reveal.radius,
                transform: [{ scale: progress }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.counterScaleBox,
                {
                  width: reveal.radius * 2,
                  height: reveal.radius * 2,
                  transform: [{ scale: invProgress }],
                },
              ]}
            >
              <View
                style={{
                  position: 'absolute',
                  left: reveal.radius - reveal.x,
                  top: reveal.radius - reveal.y,
                  width: reveal.width,
                  height: reveal.height,
                }}
              >
                <AppearanceView
                  theme={reveal.targetTheme}
                  activeMode={reveal.targetMode}
                  topInset={top}
                  bottomInset={bottom}
                  titleText={t.appearance}
                  sectionText={t.themeMode}
                  isOverlay
                />
              </View>
            </Animated.View>
          </Animated.View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskCircle: {
    position: 'absolute',
    overflow: 'hidden',
  },
  counterScaleBox: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
