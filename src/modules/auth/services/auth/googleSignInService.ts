import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from 'react-native-nitro-google-signin';

import { webClientId } from './config/googleConfig';
import type { GoogleSignInResult } from './types/googleAuthTypes';

let isConfigured = false;

/** Configure Google One Tap Sign-In once before invoking sign-in methods. */
export function ensureGoogleSignInConfigured(): void {
  if (isConfigured) {
    return;
  }
  GoogleOneTapSignIn.configure({ webClientId });
  isConfigured = true;
}

/** Run Google sign-in with Credential Manager and explicit picker fallbacks. */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  try {
    ensureGoogleSignInConfigured();
    await GoogleOneTapSignIn.checkPlayServices();

    let response = await GoogleOneTapSignIn.signIn();

    if (isNoSavedCredentialFoundResponse(response)) {
      response = await GoogleOneTapSignIn.createAccount();
    }

    if (isNoSavedCredentialFoundResponse(response)) {
      response = await GoogleOneTapSignIn.presentExplicitSignIn();
    }

    if (isSuccessResponse(response)) {
      return {
        status: 'success',
        success: true,
        data: response.data,
        error: null,
      };
    }

    if (isCancelledResponse(response)) {
      return {
        status: 'cancelled',
        success: false,
        data: null,
        error: null,
      };
    }

    if (isNoSavedCredentialFoundResponse(response)) {
      return {
        status: 'no-credential',
        success: false,
        data: null,
        error: 'No Google account or saved credential found on this device',
      };
    }

    return {
      status: 'idle',
      success: false,
      data: null,
      error: 'Google sign-in was not completed',
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Something went wrong during Google sign-in';

    return {
      status: 'error',
      success: false,
      data: null,
      error: message,
    };
  }
}
