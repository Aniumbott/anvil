import { useEffect, useState } from 'react';
import {
  type User,
  onAuthStateChanged,
  signInAnonymously,
  signOut as fbSignOut,
} from 'firebase/auth';
import { getAuthInstance, isFirebaseConfigured } from '@/lib/firebase';

/**
 * Anvil's auth model is intentionally minimal.
 *
 * On first sign-in we use anonymous auth — that gives us a stable UID for
 * Firestore scoping without asking the user to type anything. A later phase
 * can link the anonymous account to Google / email if multi-device sync is
 * actually used. For a solo dogfood the anon UID is more than enough.
 */

export type AuthState = {
  /** null = not signed in. undefined = state still loading. */
  user: User | null | undefined;
  configured: boolean;
};

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setUser(null);
      return;
    }
    try {
      const auth = getAuthInstance();
      const unsub = onAuthStateChanged(auth, (u) => setUser(u));
      return unsub;
    } catch {
      setUser(null);
      return;
    }
  }, []);

  return { user, configured: isFirebaseConfigured() };
}

export async function signInAnon(): Promise<User> {
  const auth = getAuthInstance();
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export async function signOut(): Promise<void> {
  const auth = getAuthInstance();
  await fbSignOut(auth);
}
