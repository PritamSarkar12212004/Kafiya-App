import { useCallback, useEffect, useState } from 'react';
import { popup } from '../../../core/store/popupStore';
import { AUTH_COUNTRY_CODE } from './useAuthForm';

export const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

export type OtpVerifyStatus = 'idle' | 'verifying' | 'success' | 'error';

export type UseOtpVerificationReturn = {
  otp: string;
  status: OtpVerifyStatus;
  error: string | null;
  isOtpValid: boolean;
  isVerifying: boolean;
  resendSeconds: number;
  canResend: boolean;
  onOtpChange: (value: string) => void;
  onVerifyOtp: () => void;
  onResendOtp: () => void;
  startOtpSession: () => void;
  resetOtp: () => void;
};

/** Manage 6-digit OTP entry, resend countdown, and verification state. */
export function useOtpVerification(phone: string): UseOtpVerificationReturn {
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<OtpVerifyStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SECONDS);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive || resendSeconds <= 0) {
      return;
    }

    const id = setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [timerActive, resendSeconds]);

  const isOtpValid = otp.length === OTP_LENGTH;
  const isVerifying = status === 'verifying';
  const canResend = timerActive && resendSeconds === 0 && !isVerifying;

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

  const onVerifyOtp = useCallback(() => {
    if (!isOtpValid) {
      const msg = `Please enter the ${OTP_LENGTH}-digit verification code.`;
      setError(msg);
      setStatus('error');
      popup.error('Invalid OTP', msg);
      return;
    }

    setStatus('verifying');
    setError(null);

    // Simulated verification until backend OTP API is wired.
    setTimeout(() => {
      setStatus('success');
      popup.success(
        'Verified',
        `Phone number ${AUTH_COUNTRY_CODE} ${phone} verified successfully.`,
      );
    }, 1200);
  }, [isOtpValid, phone]);

  const onResendOtp = useCallback(() => {
    if (!canResend) {
      return;
    }

    setOtp('');
    setError(null);
    setStatus('idle');
    setResendSeconds(RESEND_COOLDOWN_SECONDS);
    popup.success(
      'OTP Resent',
      `A new ${OTP_LENGTH}-digit code was sent to ${AUTH_COUNTRY_CODE} ${phone}.`,
    );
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
