import { apiGet, apiPost } from '../../../core/api';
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

export type DeletionRequest = {
  id: string;
  userId: string;
  userName: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewNote: string;
  reviewedAt: string | null;
  createdAt: string | null;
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
   * Account removal is reviewed by an admin in the web console. The request
   * only queues the account; nothing is deleted until an admin approves it.
   */
  requestAccountDeletion: () =>
    apiPost<ApiEnvelope<DeletionRequest>>('/auth/account/delete-request'),

  /** Latest request for this account, so the screen can show pending state. */
  getDeletionRequest: () =>
    apiGet<ApiEnvelope<DeletionRequest | null>>('/auth/account/delete-request'),
};
