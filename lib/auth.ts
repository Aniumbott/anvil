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
export function useGoogleSignIn() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: EFFECTIVE_CLIENT_ID,
    iosClientId: EFFECTIVE_CLIENT_ID,
    androidClientId: EFFECTIVE_CLIENT_ID,
    webClientId: EFFECTIVE_CLIENT_ID,
  });

  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle the response from the OAuth browser flow (native only).
  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const idToken = response.params['id_token'] ?? response.authentication?.idToken;
      if (!idToken) {
        setError('Google returned no id_token. Check that the Web Client ID is correct.');
        setSigningIn(false);
        return;
      }
      const auth = getAuthInstance();
      const credential = GoogleAuthProvider.credential(idToken);
      signInWithCredential(auth, credential)
        .catch((e) =>
          setError(e instanceof Error ? e.message : 'Firebase sign-in failed.'),
        )
        .finally(() => setSigningIn(false));
    } else if (response.type === 'error') {
      setError(response.error?.message ?? 'Google sign-in failed.');
      setSigningIn(false);
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      setSigningIn(false);
    }
  }, [response]);

  const signIn = useCallback(async () => {
    setError(null);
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
          setSigningIn(false);
          return;
        }
        await promptAsync();
        // setSigningIn(false) handled by the response useEffect
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
      setSigningIn(false);
    }
  }, [promptAsync]);

  return {
    signIn,
    signingIn,
    error,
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
