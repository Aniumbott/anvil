# Anvil · Roadmap

> 12-week realistic part-time roadmap (≈ 8-12 hrs/week of focused work). For full-time (40 hrs/week) treat each "week" as ~2-3 days.
> The first **5 weeks** ship a usable MVP. Weeks 6-12 layer in AI Coach, body/recovery, charts, and polish.

---

## At a glance

| Phase | Weeks | Theme | Outcome |
|---|---|---|---|
| **0** | W0 | Scaffold | Project boots on Android + web. Firebase wired. Tokens live. |
| **1** | W1-2 | Core loop | Exercise library + workout builder + session execution + history. Train tab end-to-end. |
| **2** | W3 | Design system polish | Brutalist primitives in every screen. Body map. Lottie loading. |
| **3** | W4 | Plan / Programs | Templates, program detail, set active, today's session pulls correctly. |
| **MVP** | W5 | Polish + ship | First Android APK build, first web deploy, dogfood for 1 week. |
| **4** | W6 | Body & Recovery | Daily check-in, trends, measurements, mobility routines. |
| **5** | W7 | Cardio + Conditioning | Session types, interval timer, weekly cardio volume. |
| **6** | W8-9 | AI Coach | Gemini integration, personalization, Q&A, weekly recap. |
| **7** | W10 | Analytics | PRs, calendar heatmap, exercise progression charts, export. |
| **8** | W11 | Health Connect | (EAS Dev Build) Android health integration. |
| **9** | W12 | Audit + release | A11y audit, perf budget pass, README polish, v1.0 tag. |

---

## Phase 0 · Scaffold (W0)

**Goal:** From zero to "Hello Anvil" running on web and Android.

- [ ] `npx create-expo-app anvil --template tabs` then strip and reshape per `DESIGN.md` §4.6
- [ ] Install: `expo-router`, `nativewind@4`, `lucide-react-native`, `firebase`, `@tanstack/react-query`, `zustand`, `react-hook-form`, `zod`, `react-native-svg`, `react-native-body-highlighter`, `lottie-react-native`, `date-fns`, `victory-native`
- [ ] Configure NativeWind 4 (Tailwind preset) with Anvil tokens (cream bg, brutalist scale)
- [ ] Set up TypeScript strict mode + ESLint + Prettier
- [ ] Create `design/tokens.ts` and `design/theme.tsx`
- [ ] Firebase project setup (free Spark plan): Auth + Firestore + Storage + App Check
- [ ] Firestore security rules deployed (see `DATA_MODEL.md` §4)
- [ ] `.env.example` + `.env.local` with Firebase config
- [ ] First commit, git initialized, `.gitignore` set
- [ ] App boots on `npx expo start --web` and `npx expo start --android` (Expo Go)
- [ ] Bottom tab bar with 5 placeholder tabs renders correctly

**Definition of done:** Empty tabs render in brutalist style on both platforms. Firebase Auth Google sign-in works.

---

## Phase 1 · Core training loop (W1-W2)

**Goal:** Log a real workout end-to-end. This is the irreducible product.

### W1 — Library + builder
- [ ] `scripts/seed-exercises.ts` writes exercises_global to Firestore (~1,500 docs)
- [ ] Exercise library screen `/plan/library` with search, equipment filter, body-map filter
- [ ] Exercise detail screen `/exercise/[slug]` with body map + GIF + steps
- [ ] Workout builder `/plan/builder` — add exercise rows, configure sets/reps/load kind
- [ ] Save as draft Program (1 day, no week structure yet)

### W2 — Session execution
- [ ] Today screen `/train` shows planned session or "free workout" CTA
- [ ] Active session screen `/session/[id]` with stepper inputs for weight + reps + RPE
- [ ] Rest timer (auto-starts after Log Set)
- [ ] Inline history (last 3 sessions of this exercise) above stepper
- [ ] Set log persists offline (Firestore offline cache enabled)
- [ ] Session completes → land on session detail review screen

**Definition of done:** Can build a single-day workout, start it, log all sets, finish. Works offline. Data syncs when online.

---

## Phase 2 · Design system polish (W3)

**Goal:** Every screen feels intentionally brutalist. No "still looks like a wireframe" surface.

- [ ] Button, Input, Card, Stepper components match `MASTER.md` specs (2px borders, hard offset shadows, mechanical press)
- [ ] Type scale enforced via `<Text>` wrapper components (`<Display>`, `<Heading1>`, `<Label>`, `<NumMono>`)
- [ ] Loading skeletons (brutalist: hard-edged blocks, no shimmer) for slow loads
- [ ] Empty states designed (every list/feature: "No sessions yet. Start your first one →")
- [ ] Toast component + queue management
- [ ] Lottie integrated for the 25 hero exercises (downloaded under CC license)
- [ ] Body map highlight tested with all muscle group enums
- [ ] Dark mode toggle works; both themes pass contrast audit

**Definition of done:** Visual audit on all 20 screens. Each screen looks like Anvil, not generic Expo template.

---

## Phase 3 · Programs (W4)

**Goal:** Multi-week programs work.

- [ ] Hand-code 6 template programs (PPL, UL, 5/3/1 BBB, Greyskull, Starting Strength, RR-calisthenics) as TS modules in `data/programs/`
- [ ] `scripts/seed-programs.ts` writes them to `programs_global/`
- [ ] Programs list `/plan` shows templates + user's programs
- [ ] Program detail `/program/[id]` shows the weekly template, "Clone & customize", "Set as active"
- [ ] Active program logic: `users/{uid}.activeProgramId` drives Today screen
- [ ] Day computation: current week + day-of-week → today's planned session
- [ ] Workout builder updated to support multi-week programs

**Definition of done:** User can pick PPL, set active, see Push day automatically on the right day of the week.

---

## MVP gate · W5

**Goal:** Ship to your own Android phone. Dogfood for one full training week.

- [ ] EAS Build configured (`eas.json` for Android free tier)
- [ ] Build APK with `eas build --platform android --profile preview`
- [ ] Install APK on phone via direct download
- [ ] Configure Firebase Hosting for web; `eas update` for OTA updates
- [ ] Deploy web build to `anvil.{your-domain}.web.app`
- [ ] **Dogfood for 7 days:** train your real schedule using Anvil
- [ ] File a "rough edges" punch list from real use

**MVP definition of done:** You can train for a week using only Anvil — no other app. Bugs are tracked in `docs/PUNCHLIST.md` for fixing post-MVP.

---

## Phase 4 · Body & Recovery (W6)

- [ ] Body tab `/body` with daily check-in flow (≤ 30s)
- [ ] Soreness body map (tap to set 1-5 per muscle)
- [ ] Bodyweight, sleep, readiness inputs
- [ ] Trends screen `/body/trends` with Victory Native line charts
- [ ] Monthly measurements screen `/body/measurements`
- [ ] Mobility routines (5-10 prebuilt) — execute mode with timer per move
- [ ] Recovery score: transparent formula = `clamp(0.4*sleep + 0.3*readiness − 0.3*avg(soreness), 0, 1) * 100`

---

## Phase 5 · Cardio (W7)

- [ ] Session type selector in Train (Strength / Cardio / Mobility / Mixed)
- [ ] Cardio session shape: sport + duration + distance + HR + intervals
- [ ] Interval timer (programmable rounds)
- [ ] AMRAP + EMOM block types
- [ ] History filters by session type
- [ ] Weekly cardio minutes added to History analytics

---

## Phase 6 · AI Coach (W8-W9)

### W8 — Foundations + Q&A
- [ ] Settings → AI tab: enter Gemini API key (validates on save via 1-token test call)
- [ ] `lib/gemini.ts` wrapper with model picker, error handling, retry
- [ ] Coach tab `/coach` with chat list + new thread + message stream
- [ ] System prompt with safety rules (no medical, no supplements)
- [ ] Markdown rendering for model responses (basic — bold, lists)

### W9 — Personalization + Recap
- [ ] Program personalizer flow: pick template → AI generates `UserProgram` with concrete weights + substitutions
- [ ] User reviews + edits + accepts before activating
- [ ] Weekly recap generator: run on app open if it's Monday and current ISO week has no recap
- [ ] Recap inbox `/coach/recaps` + detail `/coach/recap/[week]`
- [ ] Suggestion accept/reject UI; applied suggestions modify active program

**Definition of done:** Generate one personalized program from PPL template. Receive one Monday recap. Q&A answers stay grounded in actual session data.

---

## Phase 7 · Analytics + Export (W10)

- [ ] Calendar heatmap component (90 days, 365 days view)
- [ ] PR tracker `/train/prs` — all-time and per-exercise rep-max PRs
- [ ] Volume chart per muscle group (last 12 weeks)
- [ ] Exercise progression chart (any exercise's load × reps timeline)
- [ ] Streak counter (current + longest)
- [ ] Data export `/you/export` → JSON download (web) / share sheet (Android)
- [ ] CSV alternative

---

## Phase 8 · Health Connect (W11)

**Requires EAS Dev Build** (leaving Expo Go).

- [ ] Migrate from Expo Go to EAS Dev Build
- [ ] Install `react-native-health-connect`
- [ ] Request Health Connect permissions during onboarding (or later in Integrations)
- [ ] Pull: steps, weight (auto-imports into bodyMetrics), sleep (auto-imports), heart rate
- [ ] Manual entry stays as fallback / for web users

---

## Phase 9 · Audit + v1.0 release (W12)

- [ ] Accessibility audit: TalkBack on every primary flow
- [ ] Performance audit: cold-start < 1.8s, set log < 300ms, chart render < 1.5s
- [ ] Lighthouse pass on web (Performance > 90, A11y > 95)
- [ ] Visual regression baseline captured in Playwright (web)
- [ ] README polish; screenshots for each major screen
- [ ] `git tag v1.0.0`; final APK build
- [ ] Personal celebration: a heavy single 🪨

---

## Time-cost honest accounting

| Phase | Estimated hours |
|---|---|
| 0 — Scaffold | 8-10 |
| 1 — Core loop | 20-25 |
| 2 — Design polish | 12-15 |
| 3 — Programs | 10-12 |
| MVP gate (incl. dogfood, fixes) | 8-10 |
| 4 — Body & Recovery | 10-12 |
| 5 — Cardio | 8-10 |
| 6 — AI Coach | 20-25 |
| 7 — Analytics + Export | 10-12 |
| 8 — Health Connect | 6-8 |
| 9 — Audit + release | 8-10 |
| **Total** | **120-150 hrs** |

**At 10 hrs/week → 12-15 weeks. At 40 hrs/week → 3-4 weeks.**

---

## Risk register

| Risk | Mitigation |
|---|---|
| EAS free tier exhausted (30 builds/month) | Use `eas update` (OTA, unlimited) for JS-only changes; reserve native rebuilds for actual native dep changes |
| Firebase Spark tier hit | Solo user uses < 1% of daily quotas. Monitor via Firebase console. |
| Gemini quota exhausted | Cache substitutions; throttle recap to once/week; quota usage shown in Settings |
| Lottie animations look off-brand | Curate strictly; reject any with rounded curves or pastel palettes; fall back to ExerciseDB GIF |
| Scope creep (social, nutrition) | Explicit non-goals in DESIGN.md §1. Revisit only after v1.0. |
| Health Connect breaking changes | Wrapper in `lib/health.ts`; if API breaks, app falls back to manual entry |
