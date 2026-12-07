import type { OneTapSuccessData } from 'react-native-nitro-google-signin';

export type GoogleSignInStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'cancelled'
  | 'no-credential'
  | 'error';

export type GoogleSignInResult =
  | {
      status: 'success';
      success: true;
      data: OneTapSuccessData;
      error: null;
    }
  | {
      status: 'cancelled';
      success: false;
      data: null;
      error: null;
    }
  | {
      status: 'no-credential';
      success: false;
      data: null;
      error: string;
    }
  | {
      status: 'idle' | 'error';
      success: false;
      data: null;
      error: string;
    };

export type UseGoogleOneTapSignInReturn = {
  signIn: () => Promise<GoogleSignInResult>;
  loading: boolean;
  status: GoogleSignInStatus;
  error: string | null;
};
