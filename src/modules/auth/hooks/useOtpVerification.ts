import { useCallback, useEffect, useRef, useState } from 'react';
import { authStore } from '../../../core/store/authStore';
import { popup } from '../../../core/store/popupStore';
import { authApi } from '../services/authApi';
import { AUTH_COUNTRY_CODE } from './useAuthForm';

export const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

export type OtpVerifyStatus = 'idle' | 'verifying' | 'success' | 'error';

export type UseOtpVerificationOptions = {
  onVerified?: () => void;
};

export type UseOtpVerificationReturn = {
  otp: string;
  status: OtpVerifyStatus;
  error: string | null;
  isOtpValid: boolean;
  isVerifying: boolean;
  resendSeconds: number;
  canResend: boolean;
  onOtpChange: (value: string) => void;
  onVerifyOtp: () => Promise<void>;
  onResendOtp: () => Promise<void>;
  startOtpSession: () => void;
  resetOtp: () => void;
};

/** Manage 6-digit OTP entry, resend countdown, and live backend verification. */
export function useOtpVerification(
  phone: string,
  options: UseOtpVerificationOptions = {},
): UseOtpVerificationReturn {
  const { onVerified } = options;
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<OtpVerifyStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SECONDS);
  const [timerActive, setTimerActive] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const resendingRef = useRef(false);

  const isCounting = timerActive && resendSeconds > 0;

  useEffect(() => {
    if (!isCounting) {
      return;
    }

    const id = setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [isCounting]);

  const isOtpValid = otp.length === OTP_LENGTH;
  const isVerifying = status === 'verifying';
  const canResend =
    timerActive && resendSeconds === 0 && !isVerifying && !isResending;

  const startOtpSession = useCallback(() => {
    setOtp('');
    setError(null);
    setStatus('idle');
    setResendSeconds(RESEND_COOLDOWN_SECONDS);
    setTimerActive(true);
  }, []);

  const resetOtp = useCallback(() => {
    setOtp('');
    setError(null);
    setStatus('idle');
    setTimerActive(false);
    setResendSeconds(RESEND_COOLDOWN_SECONDS);
  }, []);

  const onOtpChange = useCallback(
    (value: string) => {
      const cleaned = value.replace(/\D/g, '').slice(0, OTP_LENGTH);
      setOtp(cleaned);

      if (error || status === 'error') {
        setError(null);
        setStatus('idle');
      }
    },
    [error, status],
  );

  const onVerifyOtp = useCallback(async () => {
    if (!isOtpValid) {
      const msg = `Please enter the ${OTP_LENGTH}-digit verification code.`;
      setError(msg);
      setStatus('error');
      popup.error('Invalid OTP', msg);
      return;
    }

    setStatus('verifying');
    setError(null);

    try {
      const res = await authApi.verifyOtp(phone, otp);
      authStore.setSession({
        user: res.data.user,
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });
      setStatus('success');
      onVerified?.();
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : 'Verification failed. Try again.';
      setError(msg);
      setStatus('error');
      popup.error('Verification Failed', msg);
    }
  }, [isOtpValid, onVerified, otp, phone]);

  const onResendOtp = useCallback(async () => {
    if (!canResend || resendingRef.current) {
      return;
    }

    resendingRef.current = true;
    setIsResending(true);
    try {
      const res = await authApi.resendOtp(phone);
      setOtp('');
      setError(null);
      setStatus('idle');
      setResendSeconds(RESEND_COOLDOWN_SECONDS);
      popup.success(
        'OTP Resent',
        __DEV__ && res.data?.devOtp
          ? `New code for ${AUTH_COUNTRY_CODE} ${phone}: ${res.data.devOtp}`
          : `A new ${OTP_LENGTH}-digit code was sent to ${AUTH_COUNTRY_CODE} ${phone}.`,
      );
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : 'Could not resend OTP right now.';
      popup.error('Resend Failed', msg);
    } finally {
      resendingRef.current = false;
      setIsResending(false);
    }
  }, [canResend, phone]);

  return {
    otp,
    status,
    error,
    isOtpValid,
    isVerifying,
    resendSeconds,
    canResend,
    onOtpChange,
    onVerifyOtp,
    onResendOtp,
    startOtpSession,
    resetOtp,
  };
}
