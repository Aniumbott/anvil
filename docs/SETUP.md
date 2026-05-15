# Anvil · First-Time Setup

> Step-by-step bring-up after `git clone`. Assumes you're on the dev machine (this Mac).

---

## 1. Prerequisites

- **Node 20+** (verified: `node --version`)
- **npm 10+** (verified: `npm --version`)
- A free [Google account](https://accounts.google.com) for Firebase and Gemini AI Studio
- (Optional) Android phone with USB debugging + a USB cable for installing APK builds

---

## 2. Install dependencies

```bash
cd /Users/aniumbott/projects/anvil
npm install
```

Should complete in 2-3 minutes. The `.npmrc` sets `legacy-peer-deps=true` so transitive peer mismatches don't block install.

---

## 3. Create the Firebase project (free Spark plan)

1. Go to [console.firebase.google.com](https://console.firebase.google.com).
2. **Add project** → name it `anvil-app` (or anything; update `.firebaserc` if different).
3. **Disable Google Analytics** (we don't need it; saves complexity).
4. Once project exists:
   - **Build → Authentication → Get started** → enable **Anonymous** provider. (Google provider optional — Anvil uses anonymous auth for cloud backup.)
   - **Build → Firestore Database → Create database** → **Production mode** → pick a region (e.g. `nam5` or your nearest).
   - **Build → App Check → Get started** *(optional)* → register Web app with reCAPTCHA v3 and Android app with Play Integrity.
   - **Skip Storage.** Anvil does not use Cloud Storage — the Spark free tier no longer includes it, and the full backup payload fits in a single Firestore document.
5. **Project settings (gear icon) → General → Your apps**:
   - **Web app:** add an app named `Anvil Web`. Copy the config object.
   - **Android app:** add `app.anvil` as package name. Skip SHA-1 for now (only needed for native Google Sign-in later).

---

## 4. Configure `.env.local`

```bash
cp .env.example .env.local
```

Open `.env.local` and paste values from the Firebase web app config:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=anvil-app.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=anvil-app
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=anvil-app.firebasestorage.app  # included in Firebase SDK config but never used by Anvil
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=1:...
EXPO_PUBLIC_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY=<reCAPTCHA site key>
```

These values are **safe to expose** in client code — Firestore security rules (already deployed) restrict access by user identity.

---

## 5. Deploy Firestore rules + indexes

Install Firebase CLI globally if you don't have it:

```bash
npm install -g firebase-tools
```

Then:

```bash
firebase login              # opens browser; sign in with the Google account that owns anvil-app
firebase use anvil-app
firebase deploy --only firestore:rules,firestore:indexes
```

This deploys `firestore.rules` and `firestore.indexes.json` to the live project.

---

## 6. Get a Gemini AI Studio API key

1. Go to [aistudio.google.com](https://aistudio.google.com).
2. Click **Get API key** → **Create API key** → pick the `anvil-app` Firebase project.
3. Copy the key. **Don't put it in `.env.local`** — Anvil prompts for it in-app on first launch (You tab → Integrations → AI). This way the key isn't bundled into any build.

---

## 7. First run

```bash
npm run web      # opens at http://localhost:8081 in your browser
# OR
npm run android  # requires Android emulator OR Expo Go on your phone (scan QR)
```

You should see the **Train tab** with brutalist styling (cream paper, hard borders, orange-red "Start session" button) and 5 bottom tabs.

---

## 8. (Later) Build an Android APK

When ready to install on your phone without a dev server running:

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

EAS Build runs in Expo's cloud (free tier: ~30 builds/month). Output is a downloadable APK URL. Open it on your phone, allow "install from unknown sources", install.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `npm install` ERESOLVE error | `.npmrc` should already set `legacy-peer-deps=true`. If still failing, run `npm install --legacy-peer-deps`. |
| Metro bundler fails with NativeWind error | Ensure `babel.config.js` includes the `nativewind/babel` plugin and `metro.config.js` wraps with `withNativeWind`. |
| Tabs render unstyled | NativeWind needs `global.css` imported in `app/_layout.tsx` (it's already wired up). |
| `Firebase not configured` error | You haven't filled in `.env.local`. Use Firebase project console → Settings → web app → SDK config. |
| `MissingGeminiKeyError` | Open the app, go to **You → Integrations → AI**, paste your AI Studio key. |
