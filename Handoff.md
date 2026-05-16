# Anvil — Handoff Document

> **Purpose:** Give the next Claude (or human) enough context to continue
> Anvil's development without re-discovering everything we've already learned.
> Read top-to-bottom once, then keep open as reference.

---

## 1. What Anvil is

A personal, cross-platform (Android primary, web PWA secondary) gym-training
app for one user (the project owner). Built solo, with strict constraints:

- **Zero recurring cost.** Firebase Spark free tier + Gemini AI Studio free
  tier. No credit card on file anywhere. No Apple Dev Account (Android + web only).
- **Offline-first.** Every feature must work fully without a network.
  Cloud is overlay/backup, not a dependency.
- **Brutalist Performance** visual aesthetic: cream paper (#F1EFE6) + ink
  black (#0A0A0A) + a deep brick (#B23A1F) accent used only for status.
  See §6 for the full design language.
- **Pillars covered:** strength/hypertrophy, calisthenics, cardio/conditioning,
  mobility/recovery.

The user is the only intended user. He's been a hands-on collaborator —
expects tight, direct responses and pushes back hard on fluff or generic UI.

---

## 2. Quick start

```bash
# Clone, install
git clone <repo>
cd anvil
npm install

# Copy + fill env (see §9 for var list)
cp .env.example .env.local

# Dev server (web + native via QR code in Expo Go)
npx expo start --tunnel

# Type check
npx tsc --noEmit

# Web bundle
npx expo export --platform web

# Production Android build (requires EAS)
eas build --profile production --platform android
```

Node 20+. macOS dev environment. Android device + Expo Go for native testing.
No iOS testing (no Apple Dev account).

---

## 3. Tech stack & non-obvious decisions

| Layer | Choice | Why |
|---|---|---|
| Framework | **Expo SDK 52 + Expo Router 4 + TypeScript strict** | Single codebase for Android + web. File-based routing. Strict TS catches bugs. |
| Styling | **NativeWind 4** (Tailwind for RN) | Same class names everywhere. `darkMode: 'class'` (not system). |
| State | **Zustand + persist middleware** (AsyncStorage) | Lightweight, no provider hell. Every store persists. Multiple narrow stores instead of one mega-store (see §4). |
| Data layer | **Bundled JSON + Firestore overlay + AsyncStorage cache** | Offline-first hybrid. See §5. |
| Auth | **Firebase Auth — Google sign-in only** | Anonymous was tried and didn't work; user-facing Google sign-in is now the only path. |
| AI | **Gemini via @google/genai (renamed from @google/generative-ai)** | Direct client calls, no Cloud Functions (free tier). Structured-output agents validated with Zod. See §7. |
| Charts | **react-native-svg hand-rolled** (CalendarHeatmap, BarChart, LineChart) | Victory-native broke with React 19. Hand-rolled SVG keeps it brutalist + lightweight. |
| Body map | **react-native-body-highlighter** with npm overrides forcing `react-native-svg@15.8.0` | Library pulled a nested copy causing "duplicate view RNSVGCircle". Override fixes it. |
| Fonts | `@expo-google-fonts/{archivo-black,space-grotesk,jetbrains-mono}` | Empty `useFonts({})` doesn't actually load — explicit weight registration required. |
| Icons | Custom **BrutalistIcons.tsx** (rect/line/polygon only) + 34 equipment PNGs | Lucide was too rounded. Tab icons hand-drawn brutalist. Equipment images are real PNGs user supplied (see §6). |

### Things that have been tried and **explicitly removed**:
- Anonymous Firebase auth (didn't work for this user)
- Firebase Storage (Spark plan no longer includes it — all blobs avoided)
- Hand-drawn SVG illustrations for equipment (user rejected twice — replaced with real PNGs)
- Lucide tab icons (too rounded for brutalist aesthetic)
- `tintColor` on equipment images (flattened detail to silhouettes — removed in v1.2.1)
- Typed routes (`experiments.typedRoutes`) — too much friction during dev
- Cloud Functions (free tier; client-direct Gemini calls instead)

---

## 4. Repository structure

```
anvil/
├── app/                          # Expo Router routes (file = URL)
│   ├── _layout.tsx              # Root: providers, font loading, sync trigger, achievement watcher
│   ├── index.tsx                # Redirect to /onboarding or /(tabs)/train based on completion
│   ├── (tabs)/                  # Bottom-tab group
│   │   ├── _layout.tsx          # Tab definitions, screenListeners haptic, filled-on-active icons
│   │   ├── train.tsx            # HOME — active session resume, deload card, "up next" CTA,
│   │   │                        #         custom-workout draft, weekly summary, recent sessions,
│   │   │                        #         library shortcut. Plan tab content was folded in here.
│   │   ├── body.tsx             # Today check-in CTA + mobility/measurements shortcuts + recent feed
│   │   ├── coach.tsx            # AI agents entry: chat, design program, plateau check, Gemini key
│   │   ├── tools.tsx            # Calculators + interval timer hub
│   │   ├── you.tsx              # Settings, grouped: DISPLAY / PROFILE / ACCOUNT & COACH / DATA / RESET
│   │   └── plan.tsx             # KEPT for deep-link compatibility but hidden via href:null in _layout
│   ├── onboarding/              # 8-step setup wizard (welcome→goals→schedule→equipment→
│   │                            #   physicals→experience→glossary→generate)
│   ├── session/active.tsx       # In-progress workout logger: Stepper inputs, set log,
│   │                            #   PR flash overlay, keyboard shortcuts on web
│   ├── library/                 # Exercise library (search, equipment detail pages, custom-new form)
│   ├── coach/                   # Chat threads, key setup, program designer, plateau breaker
│   ├── tools/                   # Sub-routes for each calculator + timer (entry via (tabs)/tools)
│   ├── programs/                # Browse + program detail
│   ├── builder/                 # Custom workout builder
│   ├── body/                    # /checkin, /measurements, /mobility, /mobility/[id]
│   ├── cardio/                  # Cardio session log + timer
│   ├── analytics/               # Dashboard + per-exercise drill-down
│   ├── achievements.tsx         # Milestone list (earned / locked)
│   ├── account.tsx              # Cloud sign-in + backup ("Log in + Backup")
│   ├── profile.tsx              # Physical params + training context
│   └── export.tsx               # Data export
│
├── components/
│   ├── ui/                      # Brutalist primitives — Badge, Button, Card, Display, Heading,
│   │                            #   Input, ListItem, NumMono, Rule, SegmentedControl, Stepper,
│   │                            #   Toast (incl. useToast), PrFlash, EmptyState, Text variants
│   │   └── icons/BrutalistIcons.tsx  # ALL tab + inline icons — hand-drawn rect/line/polygon only
│   ├── data/                    # CalendarHeatmap, BarChart, LineChart (hand-rolled SVG)
│   ├── equipment/EquipmentIllustration.tsx  # PNG loader via require.context (auto-discovery)
│   ├── layout/Screen.tsx        # Screen wrapper — responsive max-width ramp on web (see §6)
│   └── SwapExerciseSheet.tsx    # Bottom sheet for AI exercise swap
│
├── lib/
│   ├── types.ts                 # Single source of truth: Exercise, Program, Equipment, MuscleGroup,
│   │                            #   EQUIPMENT_LABELS, EQUIPMENT_CATEGORY, BODY_HIGHLIGHTER_SLUG
│   ├── settings.ts              # Persisted: hapticsEnabled, units (weight, distance)
│   ├── haptics.ts               # haptic.{light,medium,heavy,success,warning,error,selection}
│   │                            #   — gated on settings + Platform.OS
│   ├── units.ts                 # formatWeight/formatDistance/formatHeight + conversion functions
│   ├── firebase.ts              # Lazy init. Storage explicitly NOT used (Spark deprecated it).
│   ├── auth.ts                  # useAuth + useGoogleSignIn. EFFECTIVE_CLIENT_ID placeholder
│   │                            #   when env var missing (avoids hook crash — see §10).
│   ├── gemini.ts                # User-key + onboarding-key paths. generate / generateOnboarding.
│   ├── sync.ts                  # Cloud backup at users/{uid}/cloud/backup
│   ├── exerciseDb.ts            # Query layer — pulls from repo.getAllExercises()
│   ├── useKeyboardShortcuts.ts  # Web-only keyboard shortcuts hook
│   ├── repo/library.ts          # ★ Repository pattern: bundled+Firestore overlay+savedPrograms
│   │                            #   merge. syncLibrary() and useEquipmentInfo / useAllPrograms hooks.
│   ├── store/                   # All Zustand stores — narrow per domain
│   │   ├── session.ts           # Active + completed sessions
│   │   ├── workout.ts           # Custom workout builder draft
│   │   ├── programs.ts          # activeProgramId + savedPrograms (AI-generated)
│   │   ├── body.ts              # Daily check-ins + mobility log
│   │   ├── cardio.ts            # Cardio sessions
│   │   ├── coach.ts             # Chat threads
│   │   ├── profile.ts           # Demographics + training context
│   │   ├── recap.ts             # Weekly recaps cache
│   │   ├── library.ts           # Firestore overlay cache + _hasHydrated flag (race fix)
│   │   ├── customExercises.ts   # User-added library entries (id starts with `custom-`)
│   │   ├── onboarding.ts        # completed flag + draft + _hasHydrated flag
│   │   ├── onboardingUsage.ts   # Per-device cap (3 runs) on shared onboarding AI key
│   │   └── achievements.ts      # Unlocked milestones + _hasHydrated flag
│   ├── achievements/
│   │   ├── definitions.ts       # 12 milestone predicates (first PR, 100kg squat, etc.)
│   │   └── detect.ts            # useAchievementDetection hook — runs predicates, toasts on unlock
│   ├── agent/                   # AI agent layer
│   │   ├── runner.ts            # runAgent() — wraps Gemini with COACH_SYSTEM_PROMPT + athlete ctx
│   │   ├── onboardingRunner.ts  # Onboarding-only variant: uses bundled key, increments usage cap
│   │   ├── context.ts           # buildAthleteContext() — compact athlete summary for prompts
│   │   ├── schemas.ts           # Zod schemas + JSON_SCHEMA mirrors for structured output
│   │   ├── types.ts             # AgentError discriminated union + errorToMessage
│   │   ├── designProgram.ts     # AI-design a program (user key)
│   │   ├── onboardingProgram.ts # AI-design a starter program (onboarding key)
│   │   ├── swapExercise.ts      # AI exercise swap (user key)
│   │   ├── weeklyRecap.ts       # Weekly recap narrative (user key)
│   │   └── plateauBreaker.ts    # Detect 1RM stalls + prescribe action (user key)
│   ├── analytics.ts             # PR derivation
│   ├── analytics/
│   │   ├── exercise.ts          # estimated1RM (Epley), topSetPerSession, prByRepBucket,
│   │   │                        #   weeklyMuscleSets, weeklyMuscleSetsHistory (for deload detect)
│   │   └── standards.ts         # STRENGTH_STANDARDS + VOLUME_LANDMARKS (RP MEV/MAV/MRV)
│   └── prompts/coach.ts         # COACH_SYSTEM_PROMPT — strict jailbreak-resistant
│
├── data/                        # Bundled v0 seed data (ships in app, loaded instantly)
│   ├── exercises.ts             # 30 hand-curated
│   ├── exercises-curated.ts     # 78 filtered from free-exercise-db by name whitelist
│   ├── programs.ts              # 6 battle-tested templates (PPL, 5/3/1, GSLP, etc.)
│   ├── mobility.ts              # 5 routines
│   └── equipmentInfo*.ts        # EquipmentInfo for all 34 slugs, split by category
│
├── design/theme.tsx             # ThemeProvider — light/dark/system. Default: 'light'.
│                                # CRITICAL: also calls nwColorScheme.set() to sync NativeWind class.
│
├── assets/
│   ├── anvil_logo.{png,svg}     # Wired into icon/splash/adaptive/favicon via app.json
│   └── equipment/{slug}.png     # 34 PNGs — black-on-transparent line illustrations.
│                                #   Loaded via require.context (see §6 — Equipment images).
│
├── scripts/
│   ├── curate-exercises.mjs     # Filter free-exercise-db → exercises-curated.ts
│   └── seed-firestore.mjs       # ★ One-time upload of bundled data to Firestore. Requires
│                                #   firebase-service-account.json (gitignored). Run via npx tsx.
│
├── docs/                        # Architecture / decision docs (legacy)
├── tailwind.config.js           # Color tokens + custom plugin + darkMode: 'class'
├── app.json                     # Expo config — logo wired here
├── .env.example                 # ★ All required env vars documented inline
└── package.json                 # `overrides` block forces react-native-svg version
```

---

## 5. Library data — the offline-first hybrid model

Probably the most important architecture decision. Read this fully.

### The flow
```
First app launch  → bundled JSON renders instantly (no network needed)
                  → background: syncLibraryInBackground() fires (in _layout.tsx)
                  → if online + Firebase configured: fetch library/v1/{coll}/{id}
                  → write to AsyncStorage (`anvil.library`) with syncedAt

Subsequent launches → load from AsyncStorage cache
                    → use cache. Zero network.
                    → if cache stale (>24h) + online: background refresh

Always → repo functions merge in this order:
  1. usePrograms.savedPrograms / useCustomExercises.exercises  (user-saved)
  2. Firestore overlay from cache (anvil.library)
  3. Bundled JSON (data/*.ts)
```

### Files
- `lib/store/library.ts` — persisted cache + status + `_hasHydrated` flag
- `lib/repo/library.ts` — `getEquipmentInfo`, `getAllExercises`, `getAllPrograms`,
  `getAllMobility`, `getProgramById`, `useEquipmentInfo` (React hook), etc.
  `syncLibrary({ force })` does the Firestore fetch.
- `scripts/seed-firestore.mjs` — uploader. Reads bundled TS files via tsx,
  pushes to `library/v1/{equipment,exercises,programs,mobility}/{id}`.

### Critical: do NOT bypass the repo
Pages that need exercise/program data MUST go through `lib/repo/library.ts`.
The exerciseDb (`lib/exerciseDb.ts`) was refactored to consult the repo too.
Anywhere you see `import { EXERCISES }` directly from `data/exercises.ts`,
that's wrong — it bypasses Firestore overlay and customs.

### Cap budget
~165 docs per sync. With one sync/device/day, Spark free tier (50K reads/day)
supports ~300 daily-active users before quota. Cache is the gate.

---

## 6. Design language & conventions

### Brutalist Performance — the rules
- **Palette:**
  - Cream paper `#F1EFE6` (light bg), ink black `#0A0A0A` (light fg)
  - Inverted in dark mode
  - Accent `#B23A1F` (deep brick) — **status only**, never decorative
  - All defined in `tailwind.config.js` as semantic tokens (`bg`, `fg`, `accent`,
    `surface-2`, `muted-fg`, etc.) with `d-` prefix for dark variants
- **Type:**
  - Display: Archivo Black 400
  - Body / UI: Space Grotesk (400, 500, 700)
  - Numbers / monospace: JetBrains Mono (400, 500, 700)
- **Borders + edges:** thick 2px borders, square caps, miter joins. **Zero
  border-radius anywhere.** (Verified by the user multiple times.)
- **Shadows:** flat offset shadows on primary buttons only; per-variant
  shadow colors (muted-fg on primary, etc.)
- **Motion:**
  - Stack pushes: **instant**, no animation (`animation: 'none'` on Stack)
  - Modal slides only (BottomSheet keeps its slide-up via Modal component)
  - Micro-interactions: 150–300 ms with native-like easing
- **Icons:**
  - Tab icons: hand-drawn in `components/ui/icons/BrutalistIcons.tsx`
  - Only `Rect`/`Line`/`Polygon`/`Path` — no `Circle`/curves for tab/inline icons
  - 24×24 viewBox, square caps, miter joins, 2–2.5 px stroke
  - **NEVER** use Lucide or other rounded icon sets for tab/inline
  - For equipment illustrations only (bigger surfaces), curves are allowed
- **Layouts:**
  - Sections separated by `<Rule weight="thick" />` or `<Rule />`
  - `flex-col` stacks. `flex-row` for compact rows. **NO Card+Card grids of
    "uniform padding" template-look.** User has called this out explicitly.

### Anti-template policy
Quoting user-facing rules: avoid default card grids, generic hero centered
headlines, uniform radius/spacing/shadows, "safe gray-on-white". Every
surface should look intentional and opinionated. When in doubt, lean **more
brutalist**, not less.

### Equipment images
- Files at `assets/equipment/{slug}.png`. All 34 present (user generated them
  with image AI using prompts I supplied; see git history).
- Black-on-transparent line illustrations.
- Loaded via `require.context` in `components/equipment/EquipmentIllustration.tsx`
  — Metro auto-discovers new PNGs on next bundle, no code change needed.
- **DO NOT** apply `tintColor` to them. It flattens the line detail to a
  silhouette. The hero container is hardcoded `backgroundColor: '#FFFFFF'`
  in both themes (`app/library/equipment/[slug].tsx`).

### Responsive web (after v1.3.0)
`components/layout/Screen.tsx` exposes `maxWidth` prop:
- `'wide'` (default) — `md:max-w-2xl lg:max-w-4xl xl:max-w-5xl`
- `'compact'` — old `md:max-w-lg` for tight forms
- `'full'` — no constraint

Pages don't need to opt in unless they want compact. Multi-col grids on
library/equipment use `lg:w-[32.5%] xl:w-[24%]` for tile-flow.

### Units
- **All storage is metric.** kg for weight, meters for distance, cm for height.
- Convert ONLY at display time via `lib/units.ts`:
  - `formatWeight(kg, unit, opts?)`
  - `formatDistance(meters, unit, opts?)`
  - `formatHeight(cm, weightUnit)` — switches to feet/inches when lb selected
- Default weight in active session is **2.5 kg / 5 lb** (not 0). User
  explicitly asked for this — 0 displays as "BW" which was confusing.
- Bodyweight exercises with explicit `weightKg=0` still show "BW" (intentional).

---

## 7. AI agent layer

### Two key paths
Every agent goes through one of:
- `lib/agent/runner.ts` → `runAgent()` — uses **user's Gemini key** (from
  SecureStore on native, localStorage on web). For Coach chat, designProgram,
  swapExercise, weeklyRecap, plateauBreaker.
- `lib/agent/onboardingRunner.ts` → `runOnboardingAgent()` — uses **bundled
  onboarding key** (`EXPO_PUBLIC_ANVIL_ONBOARDING_KEY`), capped at 3 runs per
  device via `useOnboardingUsage`. ONLY for the onboarding-program designer.

Never call `runAgent` for the onboarding flow (we'd consume the user's quota
before they've even seen the app). Never call `runOnboardingAgent` from
non-onboarding code (drains the shared key for everyone).

### Structured output, not function calling
All agents request JSON output matching a Zod schema. The runner:
1. Prepends `COACH_SYSTEM_PROMPT` (strict + jailbreak-resistant)
2. Appends `buildAthleteContext()` for personalization
3. Appends the agent-specific instructions + JSON schema
4. Asks for "ONLY JSON, no markdown fences"
5. Strips code fences defensively, JSON.parse, Zod validate
6. Returns `{ ok: true, value: T } | { ok: false, error: AgentError }`

### Adding a new agent
1. Define the Zod schema + JSON_SCHEMA mirror in `lib/agent/schemas.ts`
2. Write `lib/agent/{name}.ts` that builds the prompt and calls `runAgent` (or
   `runOnboardingAgent` if it's the onboarding flow)
3. Add a screen at `app/coach/{name}.tsx` that triggers the agent and renders the result
4. Wire from `app/(tabs)/coach.tsx` as a Button

---

## 8. What's shipped (by version)

```
v1.0.0  Initial cut — core surfaces working
v1.1.0  Library polish + units consistency + DB sync + Swiss-army tools
        (plate calc, 1RM, %1RM, macros, interval timer)
v1.2.0  Onboarding agent + free-tier shared key + responsive web pass +
        achievements + plateau breaker + custom-exercise CRUD
v1.2.1  Hydration race fix + PR flash + deload suggestion
v1.3.0  ★ CURRENT — Bug fixes (body checkin, AI program not found, account
        crash, key refresh, PR flash repeat), tab restructure
        (Train/Body/Coach/Tools/You with filled-on-active icons), onboarding
        glossary + AI-fail bundled fallback, responsive ramp widened
        (md:2xl, lg:4xl, xl:5xl), Settings regrouped, Run-onboarding-again
        reset, "AI key"→"Gemini key" / "Cloud account"→"Log in" renames
```

Full commit history: `git log --oneline`.

---

## 9. Environment variables

Documented inline in `.env.example`. Required for full feature set:

| Var | Purpose | Required? |
|---|---|---|
| `EXPO_PUBLIC_FIREBASE_API_KEY` + project/auth/etc. | Firebase Auth + Firestore | Yes for cloud sync; rest works without |
| `EXPO_PUBLIC_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY` | App Check on web | Optional |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Native Google sign-in | Optional — fallback handled (web Firebase popup always works) |
| `EXPO_PUBLIC_DEV_GEMINI_API_KEY` | Dev-only Gemini override | Optional |
| `EXPO_PUBLIC_ANVIL_ONBOARDING_KEY` | **Shared onboarding-only Gemini key** | Required for AI onboarding (bundled fallback works without) |
| `EXPO_PUBLIC_SENTRY_DSN` | Sentry | Optional |

User has these set in `.env.local`. Do NOT commit that file.

**Firestore service account** (for `scripts/seed-firestore.mjs`) lives in
`firebase-service-account.json` at project root — also gitignored.

---

## 10. Footguns / lessons learned

The mistakes I've already paid for so you don't:

1. **`Google.useAuthRequest({ clientId: undefined })` crashes the entire
   route**, even if you never call `promptAsync()`. Fix in `lib/auth.ts`:
   pass `EFFECTIVE_CLIENT_ID` (placeholder string when env var unset),
   then gate the actual signIn via `missingClientId` flag.

2. **PR flash repeated rapidly** because `onDone` prop was a new function
   identity each parent render → useEffect dep changed → animation
   re-fired. ALWAYS `useCallback` for stable callbacks passed to animated
   children. PrFlash also drops `onDone` from its deps array defensively.

3. **Hydration race**: persisted Zustand stores have empty defaults during
   the first render before AsyncStorage rehydrates. If you make decisions
   off the empty state (e.g., achievements toast for already-earned items,
   `/index` redirect to /onboarding for completed users), you get bugs.
   Pattern: add `_hasHydrated` flag set by `onRehydrateStorage`, gate
   side-effects on it. See `lib/store/onboarding.ts`, `achievements.ts`,
   `library.ts`.

4. **`tintColor` on `<Image>` flattens grayscale/anti-aliasing to a single
   color** — turns your detailed line illustration into a black blob.
   Don't use it. Fix the bg instead (white in equipment hero).

5. **Custom programs/exercises live in their own Zustand stores**
   (`usePrograms.savedPrograms`, `useCustomExercises.exercises`), NOT in the
   library. The repo (`lib/repo/library.ts`) merges them. Any direct
   library access bypasses customs. The exerciseDb already routes via the
   repo correctly.

6. **`react-native-svg` duplicate-view crash** is from a nested copy
   pulled by `react-native-body-highlighter`. The `overrides` block in
   `package.json` pins to `15.8.0`. Don't remove it.

7. **`useFonts({})` with empty object silently fails** — fonts never load.
   Explicit weight registration required for every variant we use.

8. **Bottom tabs cap at 5.** Going to 6 was tried and rejected. Plan tab
   was folded into Train to make room for Tools. Plan file still exists
   for deep-link compatibility (hidden via `href: null`).

9. **Firebase Spark plan no longer includes Storage.** Anvil never uses it.
   The whole export fits in a single Firestore doc (`users/{uid}/cloud/backup`).

10. **Coach key state on native** is NOT refreshed by `useEffect(..., [])`
    when the user navigates back from `/coach/key`. Always use
    `useFocusEffect` for "re-read on tab focus" patterns.

11. **The `as never` casts** on `router.push()` calls are because typed
    routes are disabled (too much friction during dev). Don't try to
    re-enable typedRoutes without re-checking every push.

---

## 11. What's deferred (and the unblock for each)

| Item | Status | What unblocks it |
|---|---|---|
| Voice-mode session logging | Deferred | Needs native STT module → requires EAS Dev Build, not Expo Go |
| Health Connect / Google Fit | Deferred | Same — EAS Dev Build dependency |
| Diet planner agent | Out of scope for v1 | User decided macros calc is enough; full meal-planner is a v2+ effort |
| Macrocycle planner agent | Out of scope for v1 | 12-week phase blocks — complex; not needed yet |
| Sidebar nav on desktop web | Punted | Bottom tabs at wider column work fine on desktop for now |
| iOS build | Never | No Apple Dev account by design |

---

## 12. Known polish opportunities (low priority but visible)

These are the things I noticed but didn't fix because they're minor or
weren't on the explicit punch list:

- `app/library/custom-new.tsx` file name is stale — it also handles edit
  via `?editId=`. Rename to `custom-form.tsx` (or similar) for clarity.
- Custom exercise picker has 33 equipment chips + 21 muscle chips — no
  filter input. Quick search would halve interaction time.
- Equipment specs `equipmentInfo*.ts` could store length values typed
  (cm + ft/in) — currently strings. Refactor would let us format per unit
  preference. (Weight specs are already typed; lengths stayed text since
  most show both already.)
- Profile completeness chip on `(tabs)/you.tsx` doesn't credit `weightKg`
  as a field (only persists to body store, not profile).
- Analytics dashboard at lg+ could go 2-col (chart + standards side by side).
  Currently just stretches. Easy multi-col reflow opportunity.
- Confetti / better celebration on first PR ever (we have PR flash, but
  the very-first one deserves a longer moment).

---

## 13. How to find X — quick reference

| Want to... | Look at |
|---|---|
| Add a new tab route | `app/(tabs)/_layout.tsx` + a new file at `app/(tabs)/{name}.tsx` |
| Add a sub-route inside a tab | Sub-folder at `app/{name}/{slug}.tsx` (won't show in bar) |
| Add an exercise field | `lib/types.ts` `Exercise` type, then propagate |
| Add a new equipment slug | `lib/types.ts` `Equipment` union, `EQUIPMENT_LABELS` map,
  `EQUIPMENT_CATEGORY` map, add an entry to one of `equipmentInfo*.ts`,
  drop a PNG at `assets/equipment/{slug}.png` |
| Add an icon for a new feature | New function in `components/ui/icons/BrutalistIcons.tsx` —
  use only `Rect`/`Line`/`Polygon`/`Path`, square caps, miter joins, 24×24 viewBox |
| Add a new agent | `lib/agent/schemas.ts` (Zod) → `lib/agent/{name}.ts` (prompt) →
  `app/coach/{name}.tsx` (UI) → wire from `(tabs)/coach.tsx` |
| Add a milestone | New entry in `lib/achievements/definitions.ts` ACHIEVEMENTS array |
| Format a weight for display | `formatWeight(kg, unit, opts)` from `lib/units.ts` |
| Read user's unit preference | `useSettings((s) => s.units.weight)` |
| Run keyboard shortcut on web | `useKeyboardShortcuts({ ' ': handler })` from `lib/useKeyboardShortcuts.ts` |
| Trigger haptic | `haptic.{light/medium/heavy/success/warning/error}` from `lib/haptics.ts` |
| Show a toast | `useToast()` from `@/components/ui`, then `toast.show({ kind, message })` |
| Persist user data | New Zustand store in `lib/store/`, persist via `createJSONStorage(() => AsyncStorage)` |

---

## 14. User's stated preferences (collected over the project)

These came up enough that the next session should respect them:

- **Direct, terse responses.** Skip preamble. Skip recapping unless asked.
- **Anti-template UI.** Every surface should be opinionated, not stock.
- **Light theme default.** Already set. Don't change.
- **Haptics on by default.** Already set. Don't change.
- **Android-primary, no iOS.** Skip iOS-specific concerns.
- **Free tier everything.** No paid SaaS recommendations.
- **kg + km defaults** in Settings — user is metric. Toggle for lb/mi exists.
- **Brutalist > pretty.** When in doubt go more brutalist, never softer.
- **Never break what works.** Run tsc + web bundle after every batch.
  Commit per logical batch, not per file.
- **Push back when an idea has tradeoffs.** Don't just execute — flag
  costs (read quota, build complexity, etc.) and let user decide.

---

## 15. Suggested first session for the next Claude

1. Read this file top-to-bottom (10–15 min)
2. `git log --oneline | head -20` to see what's recent
3. `npx tsc --noEmit` to confirm green starting state
4. Ask the user what they want to work on. Don't propose work unsolicited.

If the user says "what's left to do":
- Check `Handoff.md` §11 (deferred) and §12 (polish) — those are the
  known items. Beyond that, ask what they want.

If the user reports a bug:
- Trace through the relevant files using §4 + §13 as your map.
- Reproduce the issue mentally before grepping code.
- Fix with the smallest viable change. Don't refactor surrounding code.

If the user asks for a new feature:
- Check §4 for where it goes structurally.
- Check §10 for related footguns.
- Sketch the plan in 3–5 bullets before coding.
- Run tsc after every major edit. Commit per logical step.

Good luck. The user's a strong collaborator — be useful, be direct, and
respect the brutalist aesthetic.
