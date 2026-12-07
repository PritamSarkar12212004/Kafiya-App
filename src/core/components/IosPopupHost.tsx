import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { popup, usePopupStore, type PopupType } from '../store/popupStore';
import { AppText, makeStyles, useTheme } from '../theme';

function PopupIcon({ type }: { type: PopupType }) {
  const { theme } = useTheme();
  const s = useStyles();

  if (type === 'success') {
    return (
      <View style={[s.iconWrap, s.successBg]}>
        <CheckCircle2 size={24} color={theme.colors.success} strokeWidth={2} />
      </View>
    );
  }
  if (type === 'error') {
    return (
      <View style={[s.iconWrap, s.errorBg]}>
        <AlertCircle size={24} color={theme.colors.danger} strokeWidth={2} />
      </View>
    );
  }
  return (
    <View style={[s.iconWrap, s.infoBg]}>
      <Info size={24} color={theme.colors.accent} strokeWidth={2} />
    </View>
  );
}

/**
 * Global iOS-style modal popup host, themed for Light & Dark mode.
 * Mount once at the app root inside `<ThemeProvider>`.
 */
export function IosPopupHost() {
  const { visible, type, title, message, confirmText } = usePopupStore();
  const s = useStyles();
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.92);
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        damping: 18,
        stiffness: 260,
      }).start();
    }
  }, [visible, scaleAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={popup.hide}>
      <Pressable style={s.backdrop} onPress={popup.hide}>
        <Animated.View
          style={[s.card, { transform: [{ scale: scaleAnim }] }]}
          onStartShouldSetResponder={() => true}>
          <View style={s.body}>
            <PopupIcon type={type} />
            <AppText variant="h3" style={s.title}>
              {title}
            </AppText>
            <AppText variant="bodySm" tone="secondary" style={s.message}>
              {message}
            </AppText>
          </View>

          <View style={s.divider} />

          <TouchableOpacity
            style={s.actionBtn}
            onPress={popup.hide}
            activeOpacity={0.7}>
            <AppText variant="button" tone="accent">
              {confirmText}
            </AppText>
          </TouchableOpacity>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: {
    flex: 1,
    backgroundColor: t.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: t.spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: t.colors.surfaceRaised,
    borderRadius: t.radius.xl,
    borderWidth: t.size.hairline,
    borderColor: t.colors.border,
    overflow: 'hidden',
    ...t.shadow.lg,
  },
  body: {
    paddingHorizontal: t.spacing.xl,
    paddingTop: t.spacing['2xl'],
    paddingBottom: t.spacing.xl,
    alignItems: 'center',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: t.radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: t.spacing.md,
  },
  successBg: {
    backgroundColor: t.colors.successSoft,
  },
  errorBg: {
    backgroundColor: t.colors.dangerSoft,
  },
  infoBg: {
    backgroundColor: t.colors.accentSoft,
  },
  title: {
    textAlign: 'center',
    marginBottom: t.spacing.xs,
  },
  message: {
    textAlign: 'center',
  },
  divider: {
    height: t.size.hairline,
    backgroundColor: t.colors.border,
  },
  actionBtn: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
}));
