import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { AppButton } from '../../../core/components/AppButton';
import ScreenContainer from '../../../core/components/ScreenContainer';
import { AppText } from '../../../core/theme';
import { AuthHeader } from '../components/AuthHeader';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { PhoneInputField } from '../components/PhoneInputField';
import { useAuthForm } from '../hooks/useAuthForm';
import { useAuthStyles } from '../styles/authStyles';
import { useGoogleOneTapSignIn } from '../services/auth/hook/useGoogleOneTapSignIn';

const AuthScreen = () => {
  const s = useAuthStyles();
  const form = useAuthForm();
  const { signIn,error } = useGoogleOneTapSignIn();
  console.log(error)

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
                BARISTA EDITION
              </AppText>
              <AppText variant="h1" style={s.heroTitle}>
                Sign in to Kafiya
              </AppText>
              <AppText variant="body" tone="secondary" style={s.heroSubtitle}>
                Save brew ratios, roast notes &amp; your signature recipes.
              </AppText>
            </View>
            <View style={s.formSection}>
              <AppText variant="label" tone="secondary">
                Mobile Number
              </AppText>
              <PhoneInputField
                value={form.phone}
                isFocused={form.isFocused}
                error={form.error}
                onChangeText={form.onPhoneChange}
                onFocus={form.onFocus}
                onBlur={form.onBlur}
                onSubmitEditing={form.onPhoneSubmit}
              />
              <AppButton
                title="Continue with Phone"
                onPress={form.onPhoneSubmit}
                style={s.primaryBtn}
                size="lg"
                disabled={!form.isPhoneValid}
              />
              <View style={s.dividerRow}>
                <View style={s.dividerLine} />
                <AppText variant="caption" tone="tertiary">
                  or
                </AppText>
                <View style={s.dividerLine} />
              </View>
              <GoogleAuthButton onPress={() => signIn()} />
            </View>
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
