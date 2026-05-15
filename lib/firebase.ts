import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

/**
 * Lazy Firebase init.
 *
 * Anvil uses two Firebase services: Auth (for a UID) and Firestore (for cloud
 * backup). Storage is intentionally NOT used — the free Spark plan no longer
 * includes Cloud Storage, and Anvil's entire export fits comfortably in a
 * single Firestore document.
 *
 * Config values come from `EXPO_PUBLIC_FIREBASE_*` env vars. When unset,
 * `getApp()` throws and the UI surfaces "Firebase not configured" instead
 * of crashing — local-first features keep working.
 */

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  // storageBucket included for SDK config completeness — never actually used.
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

function getApp(): FirebaseApp {
  if (app) return app;
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error(
      'Firebase not configured. Copy .env.example to .env.local and fill in EXPO_PUBLIC_FIREBASE_* values.',
    );
  }
  app = initializeApp(firebaseConfig as Required<typeof firebaseConfig>);
  return app;
}

export function getAuthInstance(): Auth {
  if (!auth) auth = getAuth(getApp());
  return auth;
}

export function getFirestoreInstance(): Firestore {
  if (!firestore) firestore = getFirestore(getApp());
  return firestore;
}

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
