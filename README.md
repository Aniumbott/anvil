# Anvil

> **Train hard. Track harder.**
> Personal cross-platform gym training app. Strength / calisthenics / cardio / mobility. Optional Gemini-powered AI coach. One TypeScript codebase shipping to Android + web. Zero recurring cost — every layer runs on a free tier.

[![Stack](https://img.shields.io/badge/stack-Expo%20%2B%20NativeWind%20%2B%20Zustand-09090B?style=flat-square)]()
[![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20Web%20(PWA)-09090B?style=flat-square)]()
[![Style](https://img.shields.io/badge/design-Brutalist%20Performance-FF4F1A?style=flat-square)]()
[![Cost](https://img.shields.io/badge/cost-%240%20(free%20tiers%20only)-16A34A?style=flat-square)]()
[![License](https://img.shields.io/badge/license-MIT-09090B?style=flat-square)](LICENSE)

---

## What's inside

**Five tabs**, each with deep sub-routes:

| Tab | What you can do |
|---|---|
| **Train** | See active session + weekly StatBlocks (sessions/volume) + recent sessions with PR counts. Resume in-progress workout. |
| **Plan** | Pick from 6 baked-in programs (PPL, Upper/Lower, 5/3/1 BBB, Greyskull LP, Starting Strength, RR calisthenics) or build a custom workout from the exercise library. |
| **Body** | 30-second daily check-in (bodyweight, sleep, readiness, soreness body-map). 5 mobility routines with timed auto-advance. Monthly tape measurements. Recovery score 0-100. |
| **Coach** | Gemini-powered chat (streaming). Configure key from AI Studio. Switch models. Persisted threads. |
| **You** | Theme picker (Light / Dark / System), haptics on/off, KG/LB + KM/MI, AI key config, data export, analytics. |

**Plus dedicated full-screen flows:**

- `/library` — 30 curated exercises, search + equipment filter, detail with front+back body map showing primary & secondary muscles.
- `/builder` — drag-in exercises from the library, configure default sets, start a session.
- `/session/active` — the daily-driver: stepper-driven weight + reps, RPE picker, rest timer banner, auto-advance through sets, automatic PR detection.
- `/programs` — browse templates, set active, start any program workout directly.
- `/cardio` — log runs/cycles/rows/walks/HIIT manually. Bonus: brutalist interval timer (rounds × work × rest) auto-saves to history.
- `/analytics` — 12-week calendar heatmap, weekly volume bar chart, volume by muscle, full PR list (per rep bucket).
- `/export` — copy/share/download all your data as JSON. Schema-versioned.

## Design

**Brutalist Performance**. Paper + ink monochromatic palette (cream `#F1EFE6` and ink black `#0A0A0A`). One accent — deep brick `#B23A1F` — used ONLY for status moments (PR badges, RPE meters, deload warnings). Never on chrome.

Hand-drawn brutalist SVG icons in the tab bar (Lucide is too rounded). Mechanical press affordance: 4×4 px offset shadow that translates on press. Hard 2px borders. Zero rounded corners.

Three-stack typography:
- **Display:** Archivo Black 900 — for big numerals & screen titles
- **Sans:** Space Grotesk 400/500/700 — UI, body, buttons
- **Mono:** JetBrains Mono 400/500/700 — set/rep/weight rows, timers

Light is the default theme. Dark inverts to ink black + cream ink + slightly lighter brick. Both validated for WCAG AA.

Full tokens, principles, anti-patterns, and per-component specs live in **`design-system/anvil/MASTER.md`**.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 52 + Expo Router 4 |
| Language | TypeScript strict mode (noUncheckedIndexedAccess, noUnusedLocals, etc.) |
| Styling | NativeWind 4 (Tailwind for RN) with `darkMode: 'class'` + tailwind-merge configured for custom Anvil color tokens |
| State | Zustand + persist middleware (AsyncStorage) — one store per domain (settings, session, workout, programs, body, cardio, coach) |
| Server cache | TanStack Query 5 (wired in root, ready for Firestore integration) |
| Forms | React Hook Form + Zod |
| Fonts | `@expo-google-fonts/*` (Archivo Black, Space Grotesk, JetBrains Mono) |
| AI | `@google/genai` (Gemini 2.5 Flash-Lite default, Flash optional) — called client-side with user's AI Studio key |
| Cloud (optional) | Firebase Auth anonymous + Firestore single-doc backup. No Cloud Storage — not on Spark free tier. |
| Health data | Manual entry (v1) → Health Connect on Android (deferred) |
| Charts | Custom SVG via `react-native-svg` (CalendarHeatmap + BarChart) |
| Icons | Hand-drawn brutalist SVG (tab bar + UI primitives) + Lucide where geometric purity matters less |
| Haptics | `expo-haptics` (toggleable in You tab) |
| Body map | `react-native-body-highlighter` |
| Clipboard | `expo-clipboard` |
| Mobile distribution | EAS Build → APK side-load |

**No Cloud Functions, no Apple Developer account, no Play Store fee.** Every layer is free.

## Repository structure

```
anvil/
├── README.md                       ← you are here
├── LICENSE                         ← MIT
├── docs/                           ← project documentation
│   ├── DESIGN.md                   ← master design doc
│   ├── DATA_MODEL.md               ← Firestore schema (future)
│   ├── AI_COACH.md                 ← Gemini integration plan
│   ├── ROADMAP.md                  ← 12-week build plan + status
│   ├── SETUP.md                    ← Firebase + key configuration
│   └── PROGRESS.md                 ← what's built (this overnight pass)
├── design-system/anvil/MASTER.md   ← design tokens + component specs
│
├── app/                            ← Expo Router routes
│   ├── _layout.tsx                 ← providers (Theme, Toast, Query, Fonts)
│   ├── (tabs)/                     ← Train / Plan / Body / Coach / You
│   ├── library/                    ← exercise library + detail
│   ├── builder/                    ← custom workout builder
│   ├── programs/                   ← templates list + detail
│   ├── session/                    ← active session logger
│   ├── body/                       ← check-in, mobility, measurements
│   ├── cardio/                     ← log + interval timer
│   ├── coach/                      ← AI chat + key config
│   ├── analytics/                  ← heatmap, charts, PRs
│   └── export.tsx                  ← data export
│
├── components/
│   ├── ui/                         ← primitive library (Button, Card, Stepper, RpePicker, ...)
│   │   ├── icons/BrutalistIcons.tsx← hand-drawn SVG icons
│   │   └── index.ts                ← single import surface
│   ├── data/                       ← CalendarHeatmap, BarChart
│   └── layout/Screen.tsx
│
├── design/                         ← runtime design tokens, theme provider
│   ├── tokens.ts                   ← TS source of truth
│   ├── theme.tsx                   ← ThemeProvider, useTheme
│   └── iconProps.ts                ← brutalist Lucide stroke props
│
├── lib/
│   ├── settings.ts                 ← global preferences (haptics, units)
│   ├── haptics.ts                  ← centralized haptic API
│   ├── utils.ts                    ← cn() with extended tailwind-merge
│   ├── exerciseDb.ts               ← seeded library query helpers
│   ├── analytics.ts                ← PR derivation, weekly volume, etc.
│   ├── export.ts                   ← JSON export builder
│   ├── gemini.ts                   ← @google/genai client wrapper
│   ├── firebase.ts                 ← lazy Firebase init (deferred, for Phase 4+)
│   ├── types.ts                    ← domain types
│   └── store/
│       ├── session.ts              ← active session + history + PR detection
│       ├── workout.ts              ← workout builder draft
│       ├── programs.ts             ← active program preference
│       ├── body.ts                 ← daily check-ins + measurements + mobility
│       ├── cardio.ts               ← cardio sessions
│       └── coach.ts                ← AI chat threads
│
├── data/                           ← static bundled data
│   ├── exercises.ts                ← 30 curated exercises
│   ├── programs.ts                 ← 6 template programs
│   └── mobility.ts                 ← 5 mobility routines
│
└── firestore.rules, firestore.indexes.json, firebase.json
                                    ← Firebase config (for when you wire it)
```

## Quick start

```bash
npm install
npm run web        # http://localhost:8081 in your browser
npm run android    # Expo Go on phone, OR Android emulator
```

Everything works **without any setup** — no Firebase, no Gemini key required. Open the app and start building a workout. Settings you configure (theme, units, AI key) persist locally via AsyncStorage.

To unlock AI Coach features, paste your Gemini AI Studio key in **You → Configure AI key** (or **Coach tab → Add your AI key**). Get one free at https://aistudio.google.com/apikey.

To wire Firebase for cloud backup (Phase 4+), follow `docs/SETUP.md`.

## Build for Android

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

The free tier covers ~30 builds/month. Output is a downloadable APK URL — open it on your phone and side-load.

## Status

**v0.1.0 — Feature complete for solo offline use.**

Phases 0-7 + 9 shipped. Phase 8 (Health Connect integration) is deferred and requires moving from Expo Go to an EAS Dev Build. See `docs/ROADMAP.md`.

## License

[MIT](LICENSE)
