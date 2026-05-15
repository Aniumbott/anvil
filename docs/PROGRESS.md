# Anvil · Build progress

This document is the snapshot of what shipped during the **2026-05-14 → 2026-05-15** overnight build pass. For the plan see `ROADMAP.md`; for what each piece does see `DESIGN.md`.

## Phases shipped

| Phase | Status | Highlights |
|---|---|---|
| 0 — Scaffold | ✅ | Expo SDK 52 + Expo Router 4 + NativeWind 4 + TypeScript strict + Firebase config + 5 brutalist tabs |
| 1 — Core training loop | ✅ | Exercise library (30 curated), workout builder, active session logger with Stepper inputs + rest timer + PR detection |
| 2 — Design system polish | ✅ | Folded into every subsequent screen build rather than chased separately |
| 3 — Programs | ✅ | 6 bundled templates (PPL, UL, 5/3/1 BBB, Greyskull LP, SS, RR), set-as-active, start-workout-directly |
| 4 — Body & Recovery | ✅ | Daily check-in (bw, sleep, readiness, soreness body map, notes, recovery score), 5 mobility routines with timer, monthly measurements |
| 5 — Cardio | ✅ | Manual log (sport, duration, distance, HR, notes), brutalist interval timer (rounds × work × rest) auto-saving |
| 6 — AI Coach | ✅ | Gemini key setup + validation, threaded chat with streaming, model picker, persisted threads |
| 7 — Analytics + export | ✅ | 12-week SVG calendar heatmap, weekly volume bar chart, volume-by-muscle, full PR list, JSON data export |
| Firebase | ✅ | Anonymous Auth + single-doc Firestore cloud backup (`users/{uid}/cloud/backup`). No Cloud Storage (Spark free tier no longer includes it). |
| 8 — Health Connect | ⏸ Deferred | Requires moving from Expo Go to EAS Dev Build; user-side decision |
| 9 — Audit + finalize | ✅ | README rewrite, LICENSE (MIT), this file, final typecheck + bundle, git history clean |

## Architecture additions during this pass

- `lib/store/programs.ts` — active program preference (Zustand persisted)
- `lib/store/body.ts` — check-ins, measurements, mobility log (Zustand persisted)
- `lib/store/cardio.ts` — cardio session log (Zustand persisted)
- `lib/store/coach.ts` — AI chat threads + messages (Zustand persisted)
- `lib/analytics.ts` — PR derivation, daily/weekly volume, muscle aggregation, exercise progression
- `lib/export.ts` — single JSON blob from every store, schema-versioned
- `lib/auth.ts` — Firebase anonymous auth + useAuth hook
- `lib/sync.ts` — single-doc cloud backup + restore (backupToCloud / fetchBackupMeta / restoreFromCloud)
- `components/data/CalendarHeatmap.tsx` — 7×N SVG grid via react-native-svg
- `components/data/BarChart.tsx` — horizontal brutalist bars
- `components/ui/RpePicker.tsx` — 9-cell RPE selector (6.0–10.0 in 0.5)
- `data/programs.ts` — 6 hand-curated training programs
- `data/mobility.ts` — 5 timed mobility routines

## Routes added

```
/account                · Firebase sign-in + cloud backup/restore
/programs               · template list
/programs/[id]          · program detail + 'Start this workout ▸'
/body/checkin           · 30-second daily check-in
/body/mobility          · routine list
/body/mobility/[id]     · routine timer (per-move + total TickScale)
/body/measurements      · monthly tape entry
/cardio                 · cardio list + weekly stats
/cardio/new             · manual cardio log
/cardio/timer           · brutalist interval timer
/coach                  · chat threads list
/coach/[id]             · chat thread (streaming)
/coach/key              · AI Studio key setup + model picker
/analytics              · heatmap + bar charts + PR list
/export                 · JSON export with copy/share/download
```

## Decisions worth noting

- **Cardio doesn't get its own tab.** The 5-tab IA in DESIGN.md §2 is preserved. Cardio is accessed via `/cardio` from the Train tab.
- **Typed routes disabled.** Expo regenerates the type union on server start; during rapid development this caused chronic friction when adding new routes. Re-enable in Phase 9 if desired.
- **Charts are bespoke SVG.** Initial plan called for victory-native, but version 41 requires React 19 (we're on 18, pinned by Expo SDK 52). Building two simple charts ourselves keeps the brutalist aesthetic anyway.
- **No Health Connect yet.** Requires `react-native-health-connect` + EAS Dev Build (can't run in Expo Go). The 'Health Connect (Phase 8)' button in You is intentionally disabled as a marker.
- **Gemini calls go client-side.** Free Firebase tier doesn't include Cloud Functions; the user enters their AI Studio key once and Anvil hits Gemini directly from the device. Acceptable for a single-user app.

## What's left for you

1. **Build the Android APK** via `eas build --platform android --profile preview` when you want to install on your phone.
2. **Push to GitHub** — `.gitignore` and `LICENSE` (MIT) are in place; `v1.0.0` is tagged. Just:
   ```
   gh repo create anvil --private --source=. --remote=origin --push
   git push --tags
   ```
   or
   ```
   git remote add origin git@github.com:YOUR_USER/anvil.git
   git push -u origin main --tags
   ```
3. **(Optional) Health Connect** — Phase 8. Migrate from Expo Go to an EAS Dev Build and wire `react-native-health-connect`. Steps in `ROADMAP.md`.

## Verified

- `npx tsc --noEmit` → exit 0
- `npx expo start --web` → bundles cleanly in ~1.2s (2787 modules)
- Every screen reachable from the bottom tabs
- Light + dark themes both render correctly
- Haptics toggleable from You
- Workout flow Plan → Builder → Session → Complete → Recent verified end-to-end
