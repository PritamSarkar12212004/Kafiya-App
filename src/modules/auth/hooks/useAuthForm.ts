import { useCallback, useState } from 'react';

export const AUTH_COUNTRY_CODE = '+91';
const MIN_PHONE_DIGITS = 10;

/**
 * Encapsulates phone input state, validation, focus tracking,
 * and authentication action handlers for the Auth flow.
 */
export function useAuthForm() {
  const [phone, setPhone] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const digitsOnly = phone.replace(/\D/g, '');
  const isPhoneValid = digitsOnly.length >= MIN_PHONE_DIGITS;

  const onPhoneChange = useCallback(
    (value: string) => {
      const cleaned = value.replace(/[^\d\s]/g, '');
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
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    // TODO: Connect OTP / phone auth API with `${AUTH_COUNTRY_CODE}${digitsOnly}`
  }, [isPhoneValid]);

  const onGooglePress = useCallback(() => {
    // TODO: Connect Google Sign-In flow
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
