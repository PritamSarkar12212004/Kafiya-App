import { apiDelete, apiPost } from '../../../core/api';
import type { AuthUser } from '../../../core/store/authStore';

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type RequestOtpResponse = {
  phone: string;
  expiresInSeconds: number;
  devOtp?: string;
  /** Set when this phone is the configured reviewer account. */
  isDemoReviewer?: boolean;
};

export type VerifyOtpResponse = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
};

export const authApi = {
  requestOtp: (phone: string) =>
    apiPost<ApiEnvelope<RequestOtpResponse>, { phone: string }>(
      '/auth/otp/request',
      { phone },
    ),

  resendOtp: (phone: string) =>
    apiPost<ApiEnvelope<RequestOtpResponse>, { phone: string }>(
      '/auth/otp/resend',
      { phone },
    ),

  verifyOtp: (phone: string, otp: string) =>
    apiPost<ApiEnvelope<VerifyOtpResponse>, { phone: string; otp: string }>(
      '/auth/otp/verify',
      { phone, otp },
    ),

  /** One-tap reviewer session — the backend owns the reviewer phone + OTP. */
  demoLogin: () =>
    apiPost<ApiEnvelope<VerifyOtpResponse>>('/auth/demo-login'),

  googleSignIn: (idToken: string) =>
    apiPost<ApiEnvelope<VerifyOtpResponse>, { idToken: string }>(
      '/auth/google',
      { idToken },
    ),

  logout: (refreshToken?: string | null) =>
    apiPost<ApiEnvelope<null>, { refreshToken?: string | null }>(
      '/auth/logout',
      { refreshToken },
    ),

  /**
   * Irreversible: removes the account, its sessions and its analytics rows.
   * The backend rejects admin accounts (they must be demoted first).
   */
  deleteAccount: () => apiDelete<ApiEnvelope<null>>('/auth/account'),
};
