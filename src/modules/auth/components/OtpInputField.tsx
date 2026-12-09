import React, { useRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { AppText } from '../../../core/theme';
import { OTP_LENGTH } from '../hooks/useOtpVerification';
import { useAuthStyles } from '../styles/authStyles';

type OtpInputFieldProps = {
  value: string;
  error: string | null;
  disabled?: boolean;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  /** Demo mode: the admin-set code is filled in and locked. */
  readOnly?: boolean;
};

export function OtpInputField({
  value,
  error,
  disabled = false,
  onChangeText,
  onSubmitEditing,
  readOnly = false,
}: OtpInputFieldProps) {
  const s = useAuthStyles();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);

  const focusInput = () => {
    const input = inputRef.current;
    if (!input || disabled || readOnly) {
      return;
    }

    if (input.isFocused()) {
      input.blur();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return;
    }

    input.focus();
  };

  return (
    <View>
      <Pressable
        onPress={focusInput}
        disabled={disabled}
        style={s.otpRow}
        accessibilityRole="none"
      >
        {Array.from({ length: OTP_LENGTH }).map((_, index) => {
          const digit = value[index] ?? '';
          const isActive =
            !disabled && index === activeIndex && value.length < OTP_LENGTH;

          return (
            <View
              key={index}
              style={[
                s.otpBox,
                digit ? s.otpBoxFilled : null,
                isActive ? s.otpBoxActive : null,
                error ? s.inputBoxError : null,
              ]}
            >
              <AppText variant="h2" tone="text">
                {digit}
              </AppText>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={OTP_LENGTH}
        editable={!disabled && !readOnly}
        autoFocus={!readOnly}
        caretHidden
        style={s.otpHiddenInput}
        accessibilityLabel="6-digit verification code"
      />
    </View>
  );
}
