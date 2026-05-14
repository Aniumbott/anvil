import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;
let storage: FirebaseStorage | null = null;

/**
 * Lazy-init Firebase. Caller must have filled in EXPO_PUBLIC_FIREBASE_* env vars.
 * Throws a clear error if config is missing — surface in UI as "Configure Firebase in Settings".
 */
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

export function getStorageInstance(): FirebaseStorage {
  if (!storage) storage = getStorage(getApp());
  return storage;
}

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
