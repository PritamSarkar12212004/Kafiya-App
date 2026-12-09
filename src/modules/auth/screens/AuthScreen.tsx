import { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { AppButton } from '../../../core/components/button';
import ScreenContainer from '../../../core/components/ScreenContainer';
import { useRemoteAppConfig } from '../../../core/hooks/useRemoteAppConfig';
import { authStore } from '../../../core/store/authStore';
import { popup } from '../../../core/store/popupStore';
import { AppText, useTheme } from '../../../core/theme';
import { AuthHeader } from '../components/AuthHeader';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { OtpInputField } from '../components/OtpInputField';
import { PhoneInputField } from '../components/PhoneInputField';
import { AUTH_COUNTRY_CODE, useAuthForm } from '../hooks/useAuthForm';
import { useOtpVerification } from '../hooks/useOtpVerification';
import { authApi } from '../services/authApi';
import { useAuthStyles } from '../styles/authStyles';
import { useGoogleOneTapSignIn } from '../services/auth/hook/useGoogleOneTapSignIn';

type AuthStep = 'phone' | 'otp';

const AuthScreen = () => {
  const s = useAuthStyles();
  const { theme } = useTheme();
  const [step, setStep] = useState<AuthStep>('phone');

  const form = useAuthForm({
    onOtpSent: () => setStep('otp'),
  });
  const otp = useOtpVerification(form.phone);
  const { startOtpSession, resetOtp } = otp;
  const { signIn, status } = useGoogleOneTapSignIn();
  const [verifyingGoogle, setVerifyingGoogle] = useState(false);
  const { data: appConfig } = useRemoteAppConfig();
  const demoPhone = appConfig?.demoReviewerEnabled
    ? appConfig.demoReviewerPhone?.trim() ?? ''
    : '';
  const demoOtp = appConfig?.demoReviewerEnabled
    ? appConfig.demoReviewerOtp?.trim() ?? ''
    : '';
  const demoEnabled = Boolean(demoPhone && demoOtp);

  // Demo mode: the admin-set phone and code are already in the inputs and both
  // are read-only, so the reviewer only taps the normal buttons.
  const { onPhoneChange } = form;
  const { onOtpChange } = otp;

  useEffect(() => {
    if (demoEnabled && form.phone !== demoPhone) {
      onPhoneChange(demoPhone);
    }
  }, [demoEnabled, demoPhone, form.phone, onPhoneChange]);

  useEffect(() => {
    if (demoEnabled && otp.otp !== demoOtp) {
      onOtpChange(demoOtp);
    }
  }, [demoEnabled, demoOtp, otp.otp, onOtpChange]);

  useEffect(() => {
    if (step === 'otp') {
      startOtpSession();
    }
  }, [step, startOtpSession]);

  const handleChangePhone = useCallback(() => {
    resetOtp();
    setStep('phone');
  }, [resetOtp]);

  const handleGoogleSignIn = useCallback(async () => {
    const result = await signIn();
    switch (result.status) {
      case 'success': {
        const idToken = result.data?.idToken;
        if (!idToken) {
          popup.error(
            'Google Sign-In Failed',
            'Google did not return an ID token.',
          );
          return;
        }
        setVerifyingGoogle(true);
        try {
          const res = await authApi.googleSignIn(idToken);
          authStore.setSession({
            user: res.data.user,
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken,
          });
        } catch (e) {
          const msg =
            e instanceof Error
              ? e.message
              : 'Unable to verify Google account with server.';
          popup.error('Google Sign-In Failed', msg);
        } finally {
          setVerifyingGoogle(false);
        }
        break;
      }
      case 'cancelled':
        popup.info('Sign-In Cancelled', 'You cancelled Google sign-in.');
        break;
      case 'no-credential':
        popup.info(
          'No Google Account Found',
          result.error ??
            'Please add a Google account on this device and try again.',
        );
        break;
      case 'error':
        popup.error(
          'Google Sign-In Failed',
          result.error ?? 'Something went wrong during Google sign-in.',
        );
        break;
      case 'idle':
        if (result.error) {
          popup.info('Sign-In Incomplete', result.error);
        }
        break;
    }
  }, [signIn]);

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <AuthHeader />
            <View style={s.hero}>
              <AppText variant="overline" tone="gold">
                {step === 'otp' ? 'VERIFICATION' : 'BARISTA EDITION'}
              </AppText>
              {demoEnabled ? (
                <View style={s.demoPill}>
                  <View style={s.demoDot} />
                  <AppText variant="overline" tone="gold" style={s.demoPillText}>
                    DEMO MODE
                  </AppText>
                </View>
              ) : null}
              <AppText variant="h1" style={s.heroTitle}>
                {step === 'otp' ? 'Enter 6-digit OTP' : 'Sign in to Kafiya'}
              </AppText>
              <AppText variant="body" tone="secondary" style={s.heroSubtitle}>
                {step === 'otp'
                  ? `We sent a 6-digit code to ${AUTH_COUNTRY_CODE} ${form.phone}.`
                  : 'Save brew ratios, roast notes & your signature recipes.'}
              </AppText>
            </View>
            {step === 'phone' ? (
              <View style={s.formSection}>
                <AppText variant="label" tone="secondary">
                  Mobile Number
                </AppText>
                <PhoneInputField
                  value={form.phone}
                  isFocused={demoEnabled ? false : form.isFocused}
                  error={form.error}
                  onChangeText={form.onPhoneChange}
                  onFocus={form.onFocus}
                  onBlur={form.onBlur}
                  onSubmitEditing={form.onPhoneSubmit}
                  readOnly={demoEnabled}
                />
                <AppButton
                  title="Continue with Phone"
                  onPress={form.onPhoneSubmit}
                  style={s.primaryBtn}
                  size="lg"
                  disabled={!form.isPhoneValid}
                  loading={form.isLoading}
                />
                <View style={s.dividerRow}>
                  <View style={s.dividerLine} />
                  <AppText variant="caption" tone="tertiary">
                    or
                  </AppText>
                  <View style={s.dividerLine} />
                </View>
                <GoogleAuthButton
                  onPress={handleGoogleSignIn}
                  loading={status === 'loading' || verifyingGoogle}
                />

              </View>
            ) : (
              <View style={s.formSection}>
                <AppText variant="label" tone="secondary">
                  Verification Code
                </AppText>
                <OtpInputField
                  value={otp.otp}
                  error={otp.error}
                  disabled={otp.isVerifying}
                  onChangeText={otp.onOtpChange}
                  onSubmitEditing={otp.onVerifyOtp}
                  readOnly={demoEnabled}
                />
                {!demoEnabled ? (
                <View style={s.otpMetaRow}>
                  <Pressable
                    onPress={handleChangePhone}
                    disabled={otp.isVerifying}
                  >
                    <AppText variant="caption" tone="accent">
                      Change number
                    </AppText>
                  </Pressable>
                  <Pressable
                    onPress={otp.onResendOtp}
                    disabled={!otp.canResend}
                  >
                    <AppText
                      variant="caption"
                      tone={otp.canResend ? 'accent' : 'tertiary'}
                    >
                      {otp.canResend
                        ? 'Resend OTP'
                        : `Resend in ${otp.resendSeconds}s`}
                    </AppText>
                  </Pressable>
                </View>
                ) : null}
                <AppButton
                  title="Verify & Continue"
                  onPress={otp.onVerifyOtp}
                  style={s.primaryBtn}
                  size="lg"
                  loading={otp.isVerifying}
                  disabled={!otp.isOtpValid}
                />

              </View>
            )}
          </View>
          <View style={s.footer}>
            <AppText variant="caption" tone="tertiary" style={s.footerText}>
              By continuing, you agree to our Terms &amp; Privacy Policy.
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

export default AuthScreen;
