import React from 'react';
import { TextInput, View } from 'react-native';
import { Phone } from 'lucide-react-native';
import { AppText, useTheme } from '../../../core/theme';
import { AUTH_COUNTRY_CODE } from '../hooks/useAuthForm';
import { useAuthStyles } from '../styles/authStyles';

type PhoneInputFieldProps = {
  value: string;
  isFocused: boolean;
  error: string | null;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSubmitEditing: () => void;
  /** Demo mode: the admin-set number is shown but can't be edited. */
  readOnly?: boolean;
};
export function PhoneInputField({
  value,
  isFocused,
  error,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  readOnly = false,
}: PhoneInputFieldProps) {
  const { theme } = useTheme();
  const s = useAuthStyles();

  return (
    <View>
      <View
        style={[
          s.inputBox,
          isFocused && s.inputBoxFocused,
          error ? s.inputBoxError : null,
        ]}
      >
        <Phone
          size={16}
          color={isFocused ? theme.colors.accent : theme.colors.textTertiary}
          strokeWidth={2}
        />

        <View style={s.countryCode}>
          <AppText variant="labelStrong" tone="text">
            {AUTH_COUNTRY_CODE}
          </AppText>
        </View>

        <View style={s.inputDivider} />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          onSubmitEditing={onSubmitEditing}
          placeholder="98765 43210"
          placeholderTextColor={theme.colors.textTertiary}
          keyboardType="phone-pad"
          maxLength={10}
          returnKeyType="done"
          editable={!readOnly}
          style={s.textInput}
          accessibilityLabel="Phone number"
          accessibilityState={{ disabled: readOnly }}
        />
      </View>
    </View>
  );
}
