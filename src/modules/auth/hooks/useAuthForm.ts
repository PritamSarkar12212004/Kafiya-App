import { useCallback, useState } from 'react';
import { popup } from '../../../core/store/popupStore';
import { authApi } from '../services/authApi';

export const AUTH_COUNTRY_CODE = '+91';
const MAX_PHONE_DIGITS = 10;

const INDIAN_PHONE_RE = /^[6-9]\d{9}$/;

type UseAuthFormOptions = {
  onOtpSent?: (phone: string) => void;
};

export function useAuthForm(options: UseAuthFormOptions = {}) {
  const { onOtpSent } = options;
  const [phone, setPhone] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const digitsOnly = phone.replace(/\D/g, '');
  const isPhoneValid = INDIAN_PHONE_RE.test(digitsOnly);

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

  const onPhoneSubmit = useCallback(async () => {
    if (!isPhoneValid) {
      const msg = 'Please enter a valid 10-digit mobile number.';
      setError(msg);
      popup.error('Invalid Mobile Number', msg);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await authApi.requestOtp(digitsOnly);
      if (__DEV__ && res.data?.devOtp) {
        popup.info(
          'Dev OTP Code',
          `Use verification code: ${res.data.devOtp}`,
        );
      }
      onOtpSent?.(digitsOnly);
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : 'Unable to send OTP. Try again.';
      setError(msg);
      popup.error('OTP Request Failed', msg);
    } finally {
      setIsLoading(false);
    }
  }, [digitsOnly, isPhoneValid, onOtpSent]);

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
    isLoading,
  };
}
