import { useCallback, useState } from 'react';
import { popup } from '../../../core/store/popupStore';

export const AUTH_COUNTRY_CODE = '+91';
const MAX_PHONE_DIGITS = 10;

export function useAuthForm() {
  const [phone, setPhone] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const digitsOnly = phone.replace(/\D/g, '');
  const isPhoneValid = digitsOnly.length === MAX_PHONE_DIGITS;

  const onPhoneChange = useCallback(
    (value: string) => {
      if (value.replace(/\D/g, '').length > MAX_PHONE_DIGITS) {
        return;
      }

      const cleaned = value.replace(/\D/g, '');
      setPhone(cleaned);

      if (error) {
        setError(null);
      }
    },
    [error],
  );
  const onFocus = useCallback(() => setIsFocused(true), []);
  const onBlur = useCallback(() => setIsFocused(false), []);

  const onPhoneSubmit = useCallback(() => {
    if (!isPhoneValid) {
      const msg = 'Please enter a valid 10-digit mobile number.';
      setError(msg);
      popup.error('Invalid Mobile Number', msg);
      return;
    }
    popup.success(
      'OTP Sent',
      `Verification code sent to ${AUTH_COUNTRY_CODE} ${digitsOnly}.`,
    );
  }, [digitsOnly, isPhoneValid]);

  const onGooglePress = useCallback(() => {
    popup.info(
      'Google Sign-In',
      'Google authentication will be connected here.',
    );
  }, []);

  return {
    phone,
    isFocused,
    error,
    isPhoneValid,
    onPhoneChange,
    onFocus,
    onBlur,
    onPhoneSubmit,
    onGooglePress,
  };
}
