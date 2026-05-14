# Anvil

> **Train hard. Track harder.**
> A personal, one-codebase gym training app for serious body training — strength, calisthenics, conditioning, and recovery — with a Gemini-powered AI coach.

[![Stack](https://img.shields.io/badge/stack-Expo%20%2B%20Firebase%20%2B%20Gemini-09090B?style=flat-square)]()
[![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20Web%20(PWA)-09090B?style=flat-square)]()
[![Style](https://img.shields.io/badge/design-Brutalist%20Performance-FF4F1A?style=flat-square)]()
[![Cost](https://img.shields.io/badge/cost-%240%20(free%20tiers%20only)-16A34A?style=flat-square)]()

---

## What is Anvil

Anvil is a **single-codebase, cross-platform** training app built for one person (the owner) but architected to scale. It runs on **Android and the web (PWA)** from one TypeScript codebase via Expo. It covers four training pillars — **strength / hypertrophy**, **calisthenics**, **cardio / conditioning**, and **mobility / recovery** — and uses Gemini (via your AI Studio key) as a real coach that adapts your programming week-over-week.

It is **free to run end-to-end**: Firebase Spark plan (no credit card), Gemini AI Studio free tier, side-loaded Android APK via EAS Build, web on Firebase Hosting. iOS support is deferred (web PWA covers it if needed).

## Why it exists

Existing apps either:
- Track lifts well but ignore recovery, cardio, and mobility (Strong, Hevy)
- Have a real AI coach but lock it behind subscription paywalls (Fitbod, Future)
- Bundle wellness features that gamify away the seriousness (most "fitness platform" apps)

Anvil is one disciplined surface that treats numbers as the hero, has zero gamification noise, and uses AI where it actually moves the needle — program design and adaptive adjustment based on what you logged.

## Design direction

**Brutalist Performance** — cream paper background, athletic orange-red accent, oversized Archivo Black numerals, JetBrains Mono for data, hard 2px borders, zero rounded corners, mechanical press states. Reads like an industrial training journal, not a wellness app.

See **`design-system/anvil/MASTER.md`** for full tokens and component specs.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 52 + Expo Router 4 |
| Language | TypeScript (strict mode) |
| Styling | NativeWind 4 (Tailwind for React Native, universal) |
| Server state | TanStack Query 5 |
| Client state | Zustand |
| Forms | React Hook Form + Zod |
| Backend | Firebase (Auth + Firestore + Storage + App Check) — Spark plan |
| AI | Gemini 2.5 Flash-Lite via `@google/genai` SDK, called client-side with user's AI Studio key |
| Health data | Manual entry (v1) → Health Connect on Android (v3, via EAS Dev Build) |
| Exercise viz | `react-native-body-highlighter` (muscle map) + `lottie-react-native` (hero exercise animations) + ExerciseDB GIFs |
| Charts | Victory Native XL |
| Icons | Lucide (`lucide-react-native`) |
| Dates | date-fns |
| Offline | TanStack Query persist + Firestore offline persistence |

**No Cloud Functions, no Apple Developer account, no Play Store fee.** Everything runs on free tiers.

## Repository structure

```
anvil/
├── README.md                   ← you are here
├── docs/
│   ├── DESIGN.md               ← master design doc (vision, IA, features, screens, data model)
│   ├── DATA_MODEL.md           ← Firestore schema in detail
│   ├── AI_COACH.md             ← Gemini integration, prompts, costs
│   └── ROADMAP.md              ← 8-week build plan
├── design-system/
│   └── anvil/
│       ├── MASTER.md           ← tokens + component specs (single source of truth)
│       └── pages/              ← per-screen overrides (created as needed)
├── app/                        ← Expo Router routes (universal)
├── components/                 ← universal UI primitives
├── features/                   ← feature modules (program/, train/, body/, coach/...)
├── design/                     ← runtime design tokens, theme provider
└── lib/                        ← firebase.ts, gemini.ts, googleFit.ts, utils
```

## Getting started (placeholder — fills in during Phase 0)

```bash
# Prereqs
node --version    # 20+
npx expo --version

# Install
npm install

# Configure
cp .env.example .env
# fill in: EXPO_PUBLIC_FIREBASE_*  (from Firebase console)
# user-entered at runtime: Gemini AI Studio API key (Settings screen)

# Run
npx expo start          # interactive picker
npx expo start --web    # web in browser
npx expo start --ios    # iOS sim or Expo Go on phone
npx expo start --android
```

## Status

🏗 **In design** — full project spec lives in `docs/DESIGN.md`. Code scaffolding starts after that doc is approved.

## License

Personal project — not licensed for redistribution at this stage.
