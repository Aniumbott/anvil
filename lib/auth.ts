import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { getAuthInstance, isFirebaseConfigured } from '@/lib/firebase';

// Required by expo-auth-session — finalizes the auth flow when the browser
// redirect comes back. No-op if already invoked.
WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/**
 * Placeholder client id used when the real env var is unset.
 *
 * `expo-auth-session/providers/google` validates client id presence at hook
 * call time — passing `undefined` throws "Client Id property `webClientId`
 * must be defined" and crashes the whole route. Since hooks must be called
 * unconditionally, we pass a valid-looking placeholder so the hook doesn't
 * throw; the `signIn` function gates on the real env var before ever
 * calling `promptAsync`, so no broken auth request is ever fired.
 */
const PLACEHOLDER_CLIENT_ID = 'unconfigured.apps.googleusercontent.com';
const EFFECTIVE_CLIENT_ID = GOOGLE_WEB_CLIENT_ID || PLACEHOLDER_CLIENT_ID;

export type AuthState = {
  /** null = signed out. undefined = state still hydrating. */
  user: User | null | undefined;
  configured: boolean;
  /** Set when Firebase config keys are present but auth setup throws (e.g.
   *  invalid authDomain, expired API key). Lets the UI distinguish a
   *  "Firebase not configured" empty state from a misconfigured one. */
  authError: string | null;
};

/** Subscribes to Firebase Auth state changes. Safe to call when Firebase isn't configured. */
export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setUser(null);
      return;
    }
    try {
      const auth = getAuthInstance();
      const unsub = onAuthStateChanged(
        auth,
        (u) => setUser(u),
        (err) => {
          setUser(null);
          setAuthError(err.message);
        },
      );
      return unsub;
    } catch (e) {
      setUser(null);
      setAuthError(e instanceof Error ? e.message : 'Firebase auth unavailable.');
      return;
    }
  }, []);

  return { user, configured: isFirebaseConfigured(), authError };
}

/**
 * Google sign-in hook.
 *
 * - On web, uses Firebase's `signInWithPopup` (no env vars needed; Firebase
 *   handles the OAuth domain).
 * - On native (Android/iOS via Expo Go), uses `expo-auth-session/providers/google`
 *   with the Firebase Web Client ID. The user grants Google in a browser, an
 *   id_token comes back, we exchange it via Firebase's `signInWithCredential`.
 *
 * The Web Client ID lives at `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. Get it from
 * Firebase Console → Authentication → Sign-in method → Google → Web SDK
 * configuration (or directly in Google Cloud Console → Credentials).
 */
/**
 * Best-effort categorization of the OAuth error so the UI can offer specific
 * remediation. Detection is done on the response params (`error`,
 * `error_description`) AND a fallback substring match on the wrapped
 * Error.message, since different expo-auth-session versions surface the
 * code in slightly different shapes.
 */
export type GoogleSignInErrorKind =
  | 'access-denied'
  | 'redirect-mismatch'
  | 'invalid-client'
  | 'missing-id-token'
  | 'firebase'
  | 'unknown';

function classifyGoogleError(
  errorParam: string | undefined,
  description: string | undefined,
  message: string,
): GoogleSignInErrorKind {
  const haystack = `${errorParam ?? ''} ${description ?? ''} ${message}`.toLowerCase();
  if (haystack.includes('access_denied') || haystack.includes('access denied')) {
    return 'access-denied';
  }
  if (
    haystack.includes('redirect_uri_mismatch') ||
    haystack.includes('redirect uri') ||
    haystack.includes('unauthorized redirect')
  ) {
    return 'redirect-mismatch';
  }
  if (
    haystack.includes('invalid_client') ||
    haystack.includes('unauthorized_client')
  ) {
    return 'invalid-client';
  }
  return 'unknown';
}

export function useGoogleSignIn() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: EFFECTIVE_CLIENT_ID,
    iosClientId: EFFECTIVE_CLIENT_ID,
    androidClientId: EFFECTIVE_CLIENT_ID,
    webClientId: EFFECTIVE_CLIENT_ID,
  });

  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<GoogleSignInErrorKind | null>(null);

  // Handle the response from the OAuth browser flow (native only).
  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const idToken = response.params['id_token'] ?? response.authentication?.idToken;
      if (!idToken) {
        setError(
          'Google returned no id_token. The Web Client ID may be from a different OAuth client than the one registered with Firebase.',
        );
        setErrorKind('missing-id-token');
        setSigningIn(false);
        return;
      }
      const auth = getAuthInstance();
      const credential = GoogleAuthProvider.credential(idToken);
      signInWithCredential(auth, credential)
        .catch((e) => {
          setError(e instanceof Error ? e.message : 'Firebase sign-in failed.');
          setErrorKind('firebase');
        })
        .finally(() => setSigningIn(false));
    } else if (response.type === 'error') {
      // Surface Google's specific error code instead of just the SDK's
      // wrapped message. "access_denied" is the most common one on Android
      // and means either (a) the OAuth consent screen is in Testing and
      // this Google account isn't on the test users list, or (b) the
      // Expo redirect URI isn't authorized for this Web Client.
      const params = (response.params ?? {}) as Record<string, string | undefined>;
      const errorParam = params['error'];
      const description = params['error_description'];
      const baseMessage = response.error?.message ?? 'Google sign-in failed.';
      const kind = classifyGoogleError(errorParam, description, baseMessage);
      const codeSuffix = errorParam ? ` [${errorParam}]` : '';
      const userMessage =
        kind === 'access-denied'
          ? `Google denied the sign-in${codeSuffix}. Most likely: your OAuth consent screen is in Testing mode and this Google account isn't a registered test user. See the steps below.`
          : kind === 'redirect-mismatch'
            ? `Google rejected the redirect URI${codeSuffix}. Add the URI shown below to your OAuth Web Client's authorized redirect URIs.`
            : kind === 'invalid-client'
              ? `Google says the client is invalid${codeSuffix}. Verify EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID matches a Web-type OAuth client in the same Firebase project.`
              : `${baseMessage}${codeSuffix}${description ? ` — ${description}` : ''}`;
      setError(userMessage);
      setErrorKind(kind);
      setSigningIn(false);
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      setSigningIn(false);
    }
  }, [response]);

  const signIn = useCallback(async () => {
    setError(null);
    setErrorKind(null);
    setSigningIn(true);
    try {
      if (Platform.OS === 'web') {
        // Web: skip the OAuth dance, use Firebase popup directly. Requires Google
        // provider enabled in Firebase Auth.
        const auth = getAuthInstance();
        await signInWithPopup(auth, new GoogleAuthProvider());
        setSigningIn(false);
      } else {
        // Native: prompt the OAuth browser flow. The useEffect above handles
        // the response.
        if (!GOOGLE_WEB_CLIENT_ID) {
          setError(
            'Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in .env.local (Firebase Auth → Google → Web SDK config).',
          );
          setErrorKind('invalid-client');
          setSigningIn(false);
          return;
        }
        await promptAsync();
        // setSigningIn(false) handled by the response useEffect
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
      setErrorKind('unknown');
      setSigningIn(false);
    }
  }, [promptAsync]);

  // The Expo proxy redirect URI that Google sees. Showing this in the UI
  // lets the user copy-paste it directly into Google Cloud Console's
  // "Authorized redirect URIs" list when a redirect-mismatch happens.
  const redirectUri =
    typeof request === 'object' && request !== null && 'redirectUri' in request
      ? (request as { redirectUri?: string }).redirectUri ?? null
      : null;

  return {
    signIn,
    signingIn,
    error,
    errorKind,
    redirectUri,
    /** True once the auth request is ready to be prompted (or always on web). */
    ready: Platform.OS === 'web' || Boolean(request),
    /** True when the Web Client ID is missing (Account screen surfaces this). */
    missingClientId: Platform.OS !== 'web' && !GOOGLE_WEB_CLIENT_ID,
  };
}

export async function signOut(): Promise<void> {
  const auth = getAuthInstance();
  await fbSignOut(auth);
}
