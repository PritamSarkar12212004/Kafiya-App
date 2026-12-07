import { useCallback, useState } from 'react';
import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from 'react-native-nitro-google-signin';

import { webClientId } from '../config/googleConfig';

GoogleOneTapSignIn.configure({
  webClientId,
});

type GoogleSignInStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'cancelled'
  | 'no-credential'
  | 'error';

export const useGoogleOneTapSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<GoogleSignInStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const signIn = useCallback(async () => {
    try {
      setLoading(true);
      setStatus('loading');
      setError(null);

      await GoogleOneTapSignIn.checkPlayServices();

      let response = await GoogleOneTapSignIn.signIn();

      // Fall back to interactive account picker when no prior credential is saved.
      if (isNoSavedCredentialFoundResponse(response)) {
        response = await GoogleOneTapSignIn.createAccount();
      }

      if (isSuccessResponse(response)) {
        setStatus('success');

        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      if (isCancelledResponse(response)) {
        setStatus('cancelled');

        return {
          success: false,
          data: null,
          error: null,
        };
      }

      if (isNoSavedCredentialFoundResponse(response)) {
        const message = 'No Google account or saved credential found on this device';
        setStatus('no-credential');
        setError(message);

        return {
          success: false,
          data: null,
          error: message,
        };
      }

      const fallbackMessage = 'Google sign-in was not completed';
      setStatus('idle');
      setError(fallbackMessage);

      return {
        success: false,
        data: null,
        error: fallbackMessage,
      };
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong during Google sign-in';

      setStatus('error');
      setError(message);

      return {
        success: false,
        data: null,
        error: message,
      };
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
