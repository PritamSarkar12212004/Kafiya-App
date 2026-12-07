import { useCallback, useState } from 'react';

import { signInWithGoogle } from '../googleSignInService';
import type {
  GoogleSignInResult,
  GoogleSignInStatus,
  UseGoogleOneTapSignInReturn,
} from '../types/googleAuthTypes';

export type {
  GoogleSignInResult,
  GoogleSignInStatus,
  UseGoogleOneTapSignInReturn,
} from '../types/googleAuthTypes';

/** Hook managing Google sign-in loading, status, and error state. */
export const useGoogleOneTapSignIn = (): UseGoogleOneTapSignInReturn => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<GoogleSignInStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const signIn = useCallback(async (): Promise<GoogleSignInResult> => {
    setLoading(true);
    setStatus('loading');
    setError(null);

    try {
      const result = await signInWithGoogle();
      setStatus(result.status);
      setError(result.error);
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    signIn,
    loading,
    status,
    error,
  };
};
