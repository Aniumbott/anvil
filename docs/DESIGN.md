# Anvil · Design Document

> **Master spec.** This is the single source of truth for what Anvil is, what it does, how it's built, and what gets shipped in which order.
> Companions: `DATA_MODEL.md` (schema), `AI_COACH.md` (Gemini), `ROADMAP.md` (timeline), `design-system/anvil/MASTER.md` (tokens).

---

## 1. Vision

### What
A **brutalist personal training app** that treats numbers as the hero. One codebase, two surfaces (Android + Web PWA), four training pillars (strength, calisthenics, cardio, mobility), one AI coach (Gemini Flash-Lite), zero recurring cost.

### Why
- **Strong / Hevy** are excellent loggers but ignore mobility, cardio, and recovery.
- **Fitbod / Future** have real AI coaching but lock everything behind monthly subscriptions.
- **All-in-one wellness platforms** dilute the seriousness with gamification and social noise.

Anvil is one disciplined surface that:
- Logs sets fast (sub-3-second flow per set)
- Plans long-term (mesocycles, blocks, periodization)
- Adapts (AI suggests adjustments based on logged RPE and volume)
- Covers all four pillars without bloating any of them
- Costs nothing to run, ever

### Who
**Primary user:** the owner (Aniket). Trains 4-6 days/week, mixed modalities, wants serious tooling without subscription fatigue.

**Architecture allows for multi-user expansion** but no social/feed/share features are in scope.

### Non-goals (v1)
- Social feed, leaderboards, group challenges
- Nutrition tracking (huge surface, separate app)
- Wearable BT pairing (user has no wearable)
- Coaching marketplace / hire-a-coach
- Video form analysis (computer vision is a separate moonshot)
- iOS native build (web PWA covers iOS browsers if ever needed)

---

## 2. Information architecture

Five top-level destinations (bottom tab bar — max 5 per Material design guidance):

```
┌──────────────────────────────────────────────────┐
│                                                  │
│  [TRAIN]  [PLAN]  [BODY]  [COACH]  [YOU]         │
│                                                  │
└──────────────────────────────────────────────────┘
```

| Tab | Owns | Key screens |
|---|---|---|
| **Train** | Today's session, recent history, quick-log | Today, Active Session, Session Detail, Calendar |
| **Plan** | Programs, mesocycles, weekly template, exercise library | Programs List, Program Detail, Workout Builder, Exercise Library, Exercise Detail |
| **Body** | Bodyweight, measurements, soreness, sleep, mobility routines | Daily Check-in, Metrics Trends, Mobility Routines |
| **Coach** | Gemini chat, weekly recap, program suggestions, Q&A | Chat, Recap Inbox, Program Generator |
| **You** | Profile, settings, integrations, data export, theme | Settings, Integrations, Data Export, About |

### Deep linking

All major screens reachable by URL/path:
- `/train` · `/train/session/[id]` · `/train/log`
- `/plan` · `/plan/program/[id]` · `/plan/builder` · `/plan/library` · `/plan/exercise/[slug]`
- `/body` · `/body/checkin` · `/body/trends`
- `/coach` · `/coach/chat/[id]` · `/coach/recap/[week]`
- `/you` · `/you/settings` · `/you/integrations` · `/you/export`

---

## 3. Feature pillars (six)

### 3.1 Program (Plan tab)

**What:** Design and manage training programs spanning weeks to months.

**Capabilities:**
- Browse 6+ baked-in template programs (PPL, Upper/Lower, 5/3/1 BBB, Greyskull LP, Starting Strength, Recommended Routine for calisthenics)
- Customize templates: substitute exercises, adjust set/rep schemes, change frequency
- Build programs from scratch with the workout builder
- Periodization shape: weekly template that repeats, mesocycle blocks (e.g. 4 weeks accumulation → 1 deload)
- AI personalization: Gemini suggests starting weights from logged history, swaps exercises to match available equipment
- Active program: one program flagged active at a time; "Train" tab pulls today's session from it
- Exercise library with filter by muscle (via body map) / equipment / difficulty

**Data:** `programs/`, `programs/{id}/template`, `exercises_global/`, `exercises_user/`
**Acceptance:** Can start, follow, and complete a 4-week template program end-to-end.

### 3.2 Train (Train tab)

**What:** Execute today's planned session and log sets faster than any competitor.

**Capabilities:**
- "Today" screen: today's planned exercises, big "Start session" CTA, link to history
- Active session screen: current exercise hero, set logger with stepper inputs (weight, reps, RPE), rest timer
- Set logging contract:
  - Tap "+" / "−" or long-press for keypad
  - One-tap "same as last set"
  - Mark PR automatically when new max for that weight×reps combo
- Supersets, drop sets, AMRAP, EMOM supported via session types
- Rest timer auto-starts after set log; configurable per exercise
- History inline (last 3 sessions of this exercise visible during logging)
- Offline-first: every action stored locally and queued for sync
- Quick-log mode: log a session without a plan (free-form workout)
- Calendar heatmap view of completed sessions

**Data:** `sessions/`, `sets/` (subcollection or denormalized array on session doc)
**Acceptance:** Sub-3-second set log on average. Works offline. Auto-syncs when online.

### 3.3 Body & Recovery (Body tab)

**What:** Capture bodyweight, measurements, soreness, sleep, and recovery signals.

**Capabilities:**
- **Daily check-in (30 seconds):**
  - Bodyweight (optional)
  - Sleep hours
  - Soreness (1-5 per major muscle group, body map UI)
  - Subjective readiness (1-10)
- Trends: line + bar charts for bodyweight, sleep, readiness over time
- Measurements: chest/waist/arms/thighs/calves (logged monthly)
- Mobility routines: 5-10 prebuilt routines, log completion
- Recovery score: simple derived from sleep + soreness + readiness (no proprietary algorithm; transparent formula)

**Data:** `bodyMetrics/{date}`, `mobilitySessions/`
**Acceptance:** Daily check-in completable in 30s; trend chart loads in <1s.

### 3.4 Cardio & Conditioning (within Train tab)

**What:** Log non-strength sessions: running, cycling, rowing, HIIT, AMRAP, EMOM.

**Capabilities:**
- Session types: steady-state, intervals, AMRAP, EMOM, circuit
- Manual entry: duration, distance, heart-rate (optional), zones (optional)
- Interval programming: define rounds in workout builder; in-session timer counts down each interval
- Trends: weekly volume (minutes), pace progression
- Treated as a session, lives in same `sessions/` collection (type = cardio)

**Acceptance:** Can log a 30-min interval session and see weekly cardio volume in trends.

### 3.5 AI Coach (Coach tab) — see `AI_COACH.md` for depth

**What:** Gemini Flash-Lite-powered coach for personalization, Q&A, and weekly recaps.

**Capabilities:**
- **Program personalizer:** Given a template + your equipment + recent history, return personalized starting weights and exercise substitutions
- **Adaptive adjuster:** Weekly, review last week's logged RPE and volume; suggest tweaks (drop top set 5kg, add a set, deload)
- **Q&A chat:** "Is RDL better than conventional deadlift for posterior chain?" — answers with citations to programming principles
- **Weekly recap:** Narrative of last week (volume, PRs, missed sessions, recommendation for next week)
- **Form Q&A from text:** "I feel pain in my left shoulder during bench" → suggests checks (grip width, scap position, mobility) and red flags
- **No autonomous changes:** every AI suggestion is shown as a card the user accepts or rejects; nothing changes silently

**Data:** `coachThreads/`, `coachRecaps/{week}`
**Acceptance:** Can generate a personalized program from a template; weekly recap available every Monday at 9am local.

### 3.6 History & Analytics (within Train tab)

**What:** See the long-term picture.

**Capabilities:**
- **Calendar heatmap** of completed sessions (last 90 days, 365 days)
- **PR tracker:** all-time and per-exercise PRs (rep-max for each rep range)
- **Volume chart:** weekly volume per muscle group, last 12 weeks
- **Exercise progression:** any exercise's load × reps over time
- **Streak counter:** current and longest training streak (rest days don't break)
- **Export:** download all data as JSON or CSV

**Acceptance:** Charts render in <1.5s; export completes for 1 year of data in <10s.

---

## 4. Architecture

### 4.1 Application layers

```
┌──────────────────────────────────────────────────────────┐
│                    UI (React Native)                     │
│  Expo Router · NativeWind · Lucide · Lottie · BodyHL     │
└──────────────────────────────────────────────────────────┘
                            │
┌──────────────────────────────────────────────────────────┐
│         Feature modules (features/*)                     │
│  program · train · body · coach · history · onboarding   │
└──────────────────────────────────────────────────────────┘
                            │
┌──────────────────────────────────────────────────────────┐
│         Domain hooks (TanStack Query + Zustand)          │
│  useSession() · useProgram() · useExercises() · ...      │
└──────────────────────────────────────────────────────────┘
                            │
┌────────────────────┬─────────────────┬───────────────────┐
│   Firebase SDK     │   Gemini SDK    │  Local storage    │
│  (auth/firestore)  │  (@google/genai)│  (AsyncStorage +  │
│                    │                 │   SecureStore)    │
└────────────────────┴─────────────────┴───────────────────┘
```

### 4.2 Offline-first contract

**Every write goes through this order:**
1. Update local cache (TanStack Query optimistic update)
2. Write to Firestore (queued offline, persisted on next connection via Firestore's built-in offline persistence)
3. Show pending state (small indicator) if not yet synced
4. On sync error: surface a non-blocking toast with retry

**Reads:**
- TanStack Query serves cache-first, revalidates in background
- Firestore offline cache enabled (`enableIndexedDbPersistence` on web, default on RN)
- App is fully functional with no network for at least 24 hours of typical use

### 4.3 Auth & security

| Concern | Mechanism |
|---|---|
| User identity | Firebase Auth — Google sign-in (matches phone, easiest path) |
| Session persistence | Firebase Auth handles it; Expo SecureStore as fallback |
| Firestore data isolation | Security rules: only `request.auth.uid == resource.data.uid` |
| Web abuse prevention | Firebase App Check (reCAPTCHA v3 on web, Play Integrity on Android) |
| Gemini API key | Stored in Expo SecureStore (mobile) / encrypted localStorage (web); never sent to Firebase |
| Sensitive data | None — workout data isn't PII-sensitive but we treat it private |

### 4.4 Data flow diagram (set log example)

```
[User taps "Log Set"]
    │
    ▼
[Zustand: setLogged() updates active-session state]
    │
    ▼
[TanStack Query: mutation runs optimistically]
    │       │
    │       └─→ UI updates immediately
    │
    ▼
[Firestore .set() with merge:true]
    │
    ├─ online → writes succeed, sync indicator hides
    │
    └─ offline → queued in Firestore offline cache
                 ↓
            (next online) → flushes automatically
```

### 4.5 Exercise visual stack

Three complementary tiers, all bundled offline:

1. **Body map** — `react-native-body-highlighter`, SVG, colored with theme tokens. Shows muscle activation on every exercise screen.
2. **Reference GIFs** — ExerciseDB JSON + GIFs (~1,300 exercises) bundled as expo-asset. Static and offline.
3. **Lottie hero animations** — ~25 big lifts get smooth vector animations via `lottie-react-native`, sourced from LottieFiles (free/CC) or VectorFitExercises (free tier).

### 4.6 Folder structure (final)

```
anvil/
├── app/                          ← Expo Router (universal routes)
│   ├── _layout.tsx
│   ├── (auth)/
│   │   └── sign-in.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx           ← bottom tab bar
│   │   ├── train.tsx
│   │   ├── plan.tsx
│   │   ├── body.tsx
│   │   ├── coach.tsx
│   │   └── you.tsx
│   ├── session/[id].tsx          ← active workout
│   ├── exercise/[slug].tsx
│   ├── program/[id].tsx
│   └── onboarding/
│       ├── equipment.tsx
│       ├── experience.tsx
│       ├── goals.tsx
│       └── done.tsx
├── components/                   ← universal primitives
│   ├── ui/                       ← Button, Input, Card, Stepper, Toast...
│   ├── data/                     ← VolumeChart, BodyMap, ExerciseGIF, LottieDemo
│   └── layout/                   ← Screen, SafeFrame, BottomTabs
├── features/                     ← feature modules
│   ├── program/
│   ├── train/
│   ├── body/
│   ├── coach/
│   ├── history/
│   └── onboarding/
├── design/
│   ├── tokens.ts                 ← color/space/type tokens, source of truth
│   ├── theme.tsx                 ← ThemeProvider, light/dark switch
│   └── styles/                   ← NativeWind preset / tailwind config
├── lib/
│   ├── firebase.ts               ← initApp, auth, firestore exports
│   ├── gemini.ts                 ← @google/genai wrapper with retry/fallback
│   ├── exerciseDb.ts             ← loads bundled exercise JSON
│   ├── analytics.ts              ← derived metrics (PRs, volume, streak)
│   └── utils/                    ← date, formatting, math
├── data/                         ← static bundled data
│   ├── exercises.json            ← seeded from ExerciseDB / free-exercise-db
│   ├── programs/                 ← template programs as JSON
│   └── lottie/                   ← 25 hero exercise .lottie files
├── docs/
├── design-system/
└── scripts/                      ← seed-firestore, build-exercise-data
```

---

## 5. Onboarding flow

First-run experience after sign-in. Each step is its own screen so back navigation works.

```
1. SIGN IN              Google sign-in (Firebase Auth)
2. EQUIPMENT            Multi-select: barbell, dumbbells, machines, cables,
                        bodyweight only, bands, kettlebells, pull-up bar
3. EXPERIENCE           Single-select: novice (<1 yr) / intermediate (1-3 yr) / advanced (3+ yr)
4. GOALS                Multi-select: strength, hypertrophy, conditioning,
                        weight loss, mobility, general fitness
5. SCHEDULE             Days per week (3/4/5/6), preferred session length
6. PROGRAM CHOICE       "Pick a template" (browse 6 baked-in) OR
                        "Generate one with AI" (requires AI key)
7. GEMINI KEY (opt)     Field + "Get a free key" link → opens aistudio.google.com
8. NOTIFICATION OPTS    Daily check-in reminder time, rest day notification
9. DONE                 Land on Train tab with today's session ready
```

**Skippable:** every step except sign-in. User can configure later in You → Settings.

---

## 6. Screen inventory (v1)

| # | Screen | Path | Purpose |
|---|---|---|---|
| 1 | Sign in | `/sign-in` | Google auth entry |
| 2 | Onboarding (5 sub-screens) | `/onboarding/*` | First-run setup |
| 3 | Train · Today | `/train` | Today's session, recent history, calendar heatmap |
| 4 | Active session | `/session/[id]` | Set logger with stepper, rest timer |
| 5 | Session detail | `/session/[id]?view=detail` | Read-only review of completed session |
| 6 | Plan · Programs | `/plan` | List of templates + your custom programs |
| 7 | Program detail | `/program/[id]` | Weekly template, edit, set active |
| 8 | Workout builder | `/plan/builder` | Build/edit a workout in the program |
| 9 | Exercise library | `/plan/library` | Searchable, filterable; body-map filter |
| 10 | Exercise detail | `/exercise/[slug]` | Body map + GIF/Lottie + steps + history |
| 11 | Body · Check-in | `/body` | Daily 30-second check-in |
| 12 | Body · Trends | `/body/trends` | Bodyweight, sleep, readiness charts |
| 13 | Body · Measurements | `/body/measurements` | Monthly tape entries |
| 14 | Body · Mobility | `/body/mobility` | Routine list + execute mode |
| 15 | Coach · Chat | `/coach` | Threaded AI conversation |
| 16 | Coach · Recap inbox | `/coach/recaps` | List of weekly recaps |
| 17 | Coach · Recap detail | `/coach/recap/[week]` | Narrative + suggested adjustments |
| 18 | You · Settings | `/you` | Profile, theme, units, notifications |
| 19 | You · Integrations | `/you/integrations` | Gemini key, Health Connect (later) |
| 20 | You · Data export | `/you/export` | Download all data as JSON/CSV |

**Total: 20 screens** for v1.

---

## 7. Cross-cutting standards

### Performance budgets
| Metric | Target |
|---|---|
| App cold-start (Android, mid-range device) | < 1.8s to first interactive |
| Set log roundtrip (tap → confirmed) | < 300ms perceived |
| Screen transition | < 200ms |
| Chart first paint (1 year of data) | < 1.5s |
| Offline → online sync (typical session) | < 5s |

### Accessibility (per WCAG 2.2 AA + platform guidelines)
- Every interactive element has `accessibilityRole` + `accessibilityLabel`
- Touch targets ≥ 48dp (Android Material)
- Dynamic type honored (no truncation as text scales)
- `prefers-reduced-motion` respected
- Color is never the only signal (PR uses 🏆 icon + accent + "PR" text)
- TalkBack tested for Train + Plan flows before each release

### Testing strategy
| Layer | Tools | Coverage target |
|---|---|---|
| Unit | Jest + React Native Testing Library | 80% on `lib/` and feature hooks |
| Integration | Firebase Emulator Suite | All Firestore reads/writes against rules |
| E2E (mobile) | Maestro (free, YAML-based) | Onboarding, log session, generate recap |
| E2E (web) | Playwright | Same flows + visual regression at 375/768/1280 |
| Type | TypeScript strict mode | 100% (no `any`) |
| Lint | ESLint + Prettier + tailwind plugin | clean |

### Internationalization
**English only for v1.** No i18n setup. YAGNI.

### Error handling
- All Firestore writes wrapped with retry logic (3 attempts, exponential backoff)
- Gemini calls wrapped with rate-limit detection → fallback to "AI coach unavailable, try again in a few minutes"
- All errors logged with Sentry free tier (5k events/month, no card needed) — optional, gated by env var
- User-facing errors: brief, actionable, never blame the user

---

## 8. Constraints & ground rules

| Constraint | Implication |
|---|---|
| **No credit card anywhere** | Firebase Spark only. No Cloud Functions. No Apple Dev account. No paid Play Store. Sentry/PostHog only if free-tier accounts already exist. |
| **Android-only mobile** | EAS Build → APK; tested on physical device; iOS coverage via web PWA if needed. |
| **Personal use** | Single tenant. Multi-user data isolation via Firestore rules but no sharing/social. |
| **Free LLM tier** | Gemini 2.5 Flash-Lite default; prompts must stay within ~1.5K daily request count. Cache responses where safe. |
| **Offline-first** | Every primary action works offline. No screen blocks on network. |
| **Public-domain content only** | Exercise data and media from MIT/PD-licensed sources (ExerciseDB, free-exercise-db, LottieFiles CC). |

---

## 9. Open questions (resolve during build)

1. **PR detection rule.** Treat a PR as new max for any reps × load combo? Or rep-PR (e.g. 8RM vs 5RM)? Default: per-rep-range PRs (PRs at 1, 3, 5, 8, 12 reps).
2. **Body map gender.** `react-native-body-highlighter` ships male + female SVGs. Default male; add gender setting in onboarding.
3. **Theme default.** Light (cream paper) or dark (rich black + acid yellow)? Default light; toggle in settings.
4. **Streak rules.** Does a missed planned day break streak? Default: only consecutive 0-volume days break it; deload weeks count if any mobility logged.
5. **Recap delivery time.** Monday 09:00 local. Notification permission asked during onboarding.

---

## 10. Definition of done (v1 launch criteria)

- [ ] All 20 screens shipped to Android APK + web PWA
- [ ] One full mesocycle (4-week program) completable end-to-end
- [ ] AI coach generates personalized program from at least 2 templates
- [ ] Weekly recap delivered automatically every Monday for 4+ consecutive weeks
- [ ] All Firestore rules tested via emulator
- [ ] Accessibility audit passes for TalkBack on Train + Plan + Body
- [ ] Offline session logging works end-to-end (airplane mode test)
- [ ] Data export produces valid JSON for full account
- [ ] No paid services in use; total monthly cost = $0
- [ ] README + DESIGN.md + DATA_MODEL.md + AI_COACH.md + ROADMAP.md all current

---

*Companion docs: see `DATA_MODEL.md` for schema, `AI_COACH.md` for Gemini integration, `ROADMAP.md` for the 12-week build plan.*
