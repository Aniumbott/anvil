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

# Regenerate synthesized anvil sounds (only if you tweak the generator)
node scripts/generate-anvil-sounds.mjs

# Deploy Firestore rules (do this after editing firestore.rules)
firebase deploy --only firestore:rules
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
| Auth | **Firebase Auth — Google sign-in only** | Web uses Firebase popup. Native (Android + Expo Go) needs `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` from Firebase Console — see §10. |
| AI | **Gemini via @google/genai** (renamed from `@google/generative-ai`) | Direct client calls, no Cloud Functions (free tier). Coach chat uses non-stream `generate()` — see §7. |
| Audio | **expo-av** | Powers the anvil-sound feedback mode. Cached `Sound` instances + rewind-before-play for rapid repeats. |
| Charts | **react-native-svg hand-rolled** (CalendarHeatmap, BarChart, LineChart) | Victory-native broke with React 19. Hand-rolled SVG keeps it brutalist + lightweight. |
| Body map | **react-native-body-highlighter** with npm overrides forcing `react-native-svg@15.8.0` | Library pulled a nested copy causing "duplicate view RNSVGCircle". Override fixes it. **TOUCH-HANDLING DROPS PATHS ON ANDROID — use chip-based selection, see §10.** |
| Fonts | `@expo-google-fonts/{archivo-black,space-grotesk,jetbrains-mono}` | Empty `useFonts({})` doesn't actually load — explicit weight registration required. |
| Icons | Custom **BrutalistIcons.tsx** (rect/line/polygon only) + 34 equipment PNGs | Lucide was too rounded. Tab icons hand-drawn brutalist. Equipment images are real PNGs user supplied. |
| Markdown | **Custom lightweight renderer** (`components/ui/Markdown.tsx`, ~250 LOC, no deps) | Gemini emits markdown by default; this parses headings/lists/code/inline-format with brutalist typography. |

### Things that have been tried and **explicitly removed**:
- Anonymous Firebase auth (didn't work for this user)
- Firebase Storage (Spark plan no longer includes it — all blobs avoided)
- Hand-drawn SVG illustrations for equipment (user rejected twice — replaced with real PNGs)
- Lucide tab icons (too rounded for brutalist aesthetic)
- `tintColor` on equipment images (flattened detail to silhouettes)
- Typed routes (`experiments.typedRoutes`) — too much friction during dev
- Cloud Functions (free tier; client-direct Gemini calls instead)
- **Coach chat streaming via `generateStream`** — RN's Android fetch buffers the body and the SDK throws "Response body is empty". Switched to non-stream `generate()` with a "Thinking…" badge + ▌ caret to carry the loading UX. See §7.
- **Tap-the-body-diagram for soreness** — `react-native-body-highlighter`'s touch handler skips paths on Android and small muscles were ~10pt anyway. Selection now lives in a 44pt chip grid; the diagram is decorative.
- Inline close-button Pressables across screens — every screen now uses `<CloseButton />`.

---

## 4. Repository structure

```
anvil/
├── app/                          # Expo Router routes (file = URL)
│   ├── _layout.tsx              # Root: providers, font loading, sync trigger, achievement watcher
│   ├── index.tsx                # Redirect to /onboarding or /(tabs)/train based on completion
│   ├── (tabs)/                  # Bottom-tab group
│   │   ├── _layout.tsx          # Tab definitions, screenListeners haptic, filled-on-active icons
│   │   ├── train.tsx            # HOME — active session, "up next", Quick start row, week summary,
│   │   │                        #         recent sessions, programs + library shortcuts.
│   │   ├── body.tsx             # Today check-in CTA + mobility/measurements icon chips + recent feed
│   │   ├── coach.tsx            # AI agents entry: primary "Open conversations" + icon chips
│   │   │                        #         (Design/Plateau/Key), recent threads (clickable)
│   │   ├── tools.tsx            # Calculators + interval timer hub
│   │   ├── you.tsx              # Settings: DISPLAY (theme + feedback) / PROFILE / ACCOUNT & COACH / DATA / RESET
│   │   └── plan.tsx             # KEPT for deep-link compatibility but hidden via href:null in _layout
│   ├── onboarding/index.tsx     # 8-step setup wizard. Glossary step ends with "ASK THE COACH" tip card.
│   ├── session/active.tsx       # In-progress workout logger: Stepper inputs, set log,
│   │                            #   PR flash overlay, SR-aware keyboard shortcuts on web
│   ├── library/                 # Exercise library (search, equipment detail pages, custom-new form)
│   ├── coach/                   # ★ index.tsx renamed to threads.tsx (was colliding with (tabs)/coach.tsx)
│   │   ├── threads.tsx          # Conversation list — pushed from "Open conversations" CTA
│   │   ├── [id].tsx             # Chat thread — Markdown-rendered replies, non-stream gemini, ▌ caret
│   │   ├── key.tsx, design.tsx, plateau.tsx, recap.tsx, _layout.tsx
│   ├── tools/                   # Sub-routes for each calculator + timer
│   ├── programs/                # Browse + program detail
│   ├── builder/                 # Custom workout builder. Loads from /builder?programId=X&workoutId=Y
│   ├── body/                    # /checkin (chip-based soreness picker), /measurements, /mobility, /mobility/[id]
│   ├── cardio/                  # Cardio session log + timer (timer screen is scrollable)
│   ├── analytics/               # Dashboard + per-exercise drill-down
│   ├── achievements.tsx         # Milestone list (earned / locked)
│   ├── account.tsx              # Cloud sign-in + backup. Inline setup card on Android when env missing.
│   ├── profile.tsx              # Physical params + training context
│   └── export.tsx               # Data export
│
├── components/
│   ├── ui/
│   │   ├── Badge, Button, Card, EmptyState, Input, ListItem, Rule, RpePicker,
│   │   ├── SegmentedControl, Skeleton, StatBlock, Stepper, Toast, PrFlash, Text variants
│   │   ├── BottomSheet.tsx      # Uses <CloseButton onPress={onClose} />
│   │   ├── CloseButton.tsx      # ★ Shared header X button — hitSlop, accessibilityRole, haptic.light → router.back
│   │   ├── IconActionChip.tsx   # ★ Brutalist icon+label chip with offset shadow + press translate animation
│   │   ├── Markdown.tsx         # ★ Custom markdown renderer + stripMarkdown(): headings, lists, code, **bold**, *italic*, `code`
│   │   └── icons/BrutalistIcons.tsx  # ALL tab + inline icons — hand-drawn rect/line/polygon only
│   ├── data/                    # CalendarHeatmap, BarChart, LineChart (hand-rolled SVG)
│   ├── equipment/EquipmentIllustration.tsx  # PNG loader via require.context (auto-discovery)
│   ├── layout/Screen.tsx        # Screen wrapper — responsive max-width ramp on web (see §6)
│   └── SwapExerciseSheet.tsx    # Bottom sheet for AI exercise swap
│
├── lib/
│   ├── types.ts                 # Single source of truth: Exercise, Program, Equipment, MuscleGroup,
│   │                            #   EQUIPMENT_LABELS, EQUIPMENT_CATEGORY, BODY_HIGHLIGHTER_SLUG
│   ├── settings.ts              # ★ v2: feedbackMode: 'silent'|'haptic'|'anvil' (migrated from hapticsEnabled bool)
│   │                            #   + units (weight, distance)
│   ├── haptics.ts               # ★ Dispatches haptics OR plays anvil samples (lib/haptics.ts) based on feedbackMode.
│   │                            #   Public API (haptic.light/medium/heavy/success/warning/error/selection) unchanged.
│   ├── useReducedMotion.ts      # ★ AccessibilityInfo subscriber — used by PrFlash to skip overlay animation
│   ├── useKeyboardShortcuts.ts  # Web-only — now SR-aware (no-op when screen reader on)
│   ├── units.ts                 # formatWeight/formatDistance/formatHeight + conversion functions
│   ├── firebase.ts              # Lazy init. Storage explicitly NOT used (Spark deprecated it).
│   ├── auth.ts                  # useAuth (now exposes authError) + useGoogleSignIn.
│   ├── gemini.ts                # ★ generate() now accepts {systemInstruction}. GeminiEmptyResponseError +
│   │                            #   GeminiTimeoutError. 30s withTimeout wraps every call.
│   ├── sync.ts                  # ★ Zod-validates restore payload + snapshot+rollback on partial failure.
│   │                            #   Backward-compat for v1 backups (hapticsEnabled → feedbackMode).
│   ├── exerciseDb.ts            # Query layer. equipmentGroupedByCategory iterates ALL 34 slugs now.
│   ├── repo/library.ts          # ★ Repository pattern. syncLibrary surfaces permission-denied as actionable msg.
│   ├── store/                   # Narrow stores
│   │   ├── session.ts           # ★ _hasHydrated added
│   │   ├── workout.ts           # ★ loadFromProgramWorkout() expands ProgramExercise → DraftSets
│   │   ├── programs.ts          # ★ _hasHydrated added
│   │   ├── body.ts              # ★ _hasHydrated added
│   │   ├── cardio.ts            # (unchanged this session)
│   │   ├── coach.ts             # Chat threads
│   │   ├── profile.ts           # ★ _hasHydrated added
│   │   ├── recap.ts             # Weekly recaps cache
│   │   ├── library.ts           # _hasHydrated (race fix from earlier)
│   │   ├── customExercises.ts   # User-added library entries (id starts with `custom-`)
│   │   ├── onboarding.ts        # completed flag + draft + _hasHydrated
│   │   ├── onboardingUsage.ts   # Per-device cap (3 runs) — now reset by "Run onboarding again"
│   │   └── achievements.ts      # Unlocked milestones + _hasHydrated
│   ├── achievements/
│   │   ├── definitions.ts       # 12 milestone predicates
│   │   └── detect.ts            # useAchievementDetection hook
│   ├── agent/                   # AI agent layer
│   │   ├── runner.ts            # runAgent() — user key. Catches ContextNotReadyError, GeminiTimeoutError,
│   │   │                        #   GeminiEmptyResponseError → typed AgentErrors.
│   │   ├── onboardingRunner.ts  # Onboarding-only variant: uses bundled key, increments usage cap
│   │   ├── context.ts           # ★ buildAthleteContext() THROWS ContextNotReadyError if any source store
│   │   │                        #   not yet hydrated. isAthleteContextReady() helper exposed too.
│   │   ├── schemas.ts           # Zod schemas + JSON_SCHEMA mirrors for structured output
│   │   ├── types.ts             # ★ AgentError now has 8 kinds: missing-key, rate-limit, validation, network,
│   │   │                        #   safety-block, timeout, not-ready, unknown. errorToMessage covers each.
│   │   ├── designProgram.ts, swapExercise.ts, weeklyRecap.ts, plateauBreaker.ts
│   │   └── onboardingProgram.ts
│   ├── analytics.ts             # PR derivation
│   ├── analytics/exercise.ts, standards.ts
│   └── prompts/coach.ts         # ★ COACH_SYSTEM_PROMPT rewritten — broader scope (nutrition principles,
│                                #   Anvil feature knowledge); kept safety rails + anti-jailbreak intact.
│
├── data/                        # Bundled v0 seed data
│   ├── exercises.ts, exercises-curated.ts, programs.ts, mobility.ts
│   └── equipmentInfo*.ts        # EquipmentInfo for all 34 slugs, split into 3 sibling files
│
├── design/theme.tsx             # ThemeProvider — light/dark/system. Default: 'light'.
├── design/tokens.ts             # Palette (incl. warning + destructive), font sizes, spacing, durations.
│
├── assets/
│   ├── anvil_logo.{png,svg}
│   ├── equipment/{slug}.png     # 34 PNGs
│   └── sounds/anvil/            # ★ Synthesized anvil voices for feedbackMode='anvil'
│       └── {tap,clang,heavy,error}.wav  # ~51 KB total, modal synthesis from generate-anvil-sounds.mjs
│
├── scripts/
│   ├── curate-exercises.mjs
│   ├── seed-firestore.mjs       # One-time upload of bundled data to Firestore
│   ├── generate-anvil-sounds.mjs  # ★ Modal-synthesis WAV generator (run with `node`, no deps)
│   └── source-anvil-sounds.md   # ★ How to swap in real CC0 samples (freesound/pixabay/mixkit + ffmpeg)
│
├── docs/
│   └── prompts/coach-system.md  # Source-of-truth for COACH_SYSTEM_PROMPT (mirror of lib/prompts/coach.ts)
├── firestore.rules              # ★ Added public-read rule for `library/{version}/{collection}/{doc}`
├── tailwind.config.js, app.json, .env.example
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
  `syncLibrary({ force })` does the Firestore fetch. **Catches permission-denied
  and surfaces an actionable message — "deploy firestore.rules then retry".**
- `scripts/seed-firestore.mjs` — uploader. Reads bundled TS files via tsx,
  pushes to `library/v1/{equipment,exercises,programs,mobility}/{id}`.

### Firestore rules — deploy after editing
`firestore.rules` now allows public read on `library/{version}/{collection}/{doc}`
(was missing — sync was throwing "insufficient permissions"). After any rule
edit run `firebase deploy --only firestore:rules`.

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
  - Warning amber `#B45309`, destructive red `#991B1B` — used in soreness chip intensity
  - All defined in `tailwind.config.js` as semantic tokens with `d-` prefix for dark variants
- **Type:** Display Archivo Black, body Space Grotesk, numbers JetBrains Mono.
- **Borders + edges:** thick 2px borders, square caps, miter joins. **Zero border-radius anywhere.**
- **Shadows:** flat offset shadows. `Button` + `IconActionChip` both implement the ink-shadow-at-(4,4)-with-press-translate pattern. Match it when adding new card-like buttons.
- **Motion:**
  - Stack pushes: instant (`animation: 'none'` on Stack)
  - Modal slides only (BottomSheet)
  - Micro-interactions: 150–300 ms with native-like easing
  - **Reduce-motion respected** via `lib/useReducedMotion.ts` — PrFlash falls back to static stamp
- **Icons:**
  - Tab icons + inline icons: hand-drawn in `BrutalistIcons.tsx`
  - Only `Rect`/`Line`/`Polygon`/`Path` — no `Circle`/curves for tab/inline icons
  - 24×24 viewBox, square caps, miter joins, 2–2.5 px stroke
  - **NEVER** use Lucide or other rounded icon sets for tab/inline
  - **Tab: Tools** is now an anvil silhouette (was calculator — collapsed to a blob)
  - New since v1.3: `MobilityBrut`, `MeasureBrut`, `DesignBrut`, `PlateauBrut`, `KeyBrut` for action chips
- **Layouts:**
  - Sections separated by `<Rule weight="thick" />` or `<Rule />`
  - `flex-col` stacks. `flex-row` for compact rows. **NO Card+Card grids of "uniform padding" template-look.**

### Close buttons
Every screen header X uses `<CloseButton />` from `components/ui`. **Do not inline
the `<Pressable><CloseBrut/></Pressable>` pattern** — the shared component bakes
hitSlop (44pt tap target), accessibilityRole, haptic.light, and router.back.
Props: `label?` (override default "Close"), `size?`, `onPress?` (override
back nav, e.g. BottomSheet uses it), `hapticOnPress?` ('light' | 'medium' | null).

### Icon action chips
Compact brutalist chip-style buttons with icon + 1-word label + offset shadow
+ press translate. Used in Train Quick start, Coach action row, Body "More" row.
`<IconActionChip icon={...} label="..." accessibilityLabel="..." onPress={...} />`.
Always pass `accessibilityLabel` if the visible label is abbreviated.

### Markdown rendering
Coach replies render via `<Markdown>{content}</Markdown>` from `components/ui`.
Supports `#`/`##`/`###` headings, paragraphs, ordered + unordered lists,
blockquotes, fenced code, inline `**bold**` `*italic*` `\`code\``. Use
`stripMarkdown(text)` for previews / chat-list snippets.

### Anti-template policy
Avoid default card grids, generic hero centered headlines, uniform
radius/spacing/shadows, "safe gray-on-white". Every surface should look
intentional and opinionated. When in doubt, lean **more brutalist**, not less.

### Equipment images
- Files at `assets/equipment/{slug}.png`. All 34 present.
- Loaded via `require.context` in `components/equipment/EquipmentIllustration.tsx`.
- **Equipment hero** in `library/equipment/[slug].tsx` now uses `px-0 py-3` —
  the PNGs ship with generous transparent padding, so any container padding
  doubles up and makes the silhouette look small. Illustration size 280 px.
- **DO NOT** apply `tintColor` to them. Fix the bg instead (white in hero).

### Responsive web
`components/layout/Screen.tsx` exposes `maxWidth` prop: `'wide'` (default —
`md:max-w-2xl lg:max-w-4xl xl:max-w-5xl`), `'compact'` (`md:max-w-lg`), `'full'`.
Multi-col grids on library/equipment use `lg:w-[32.5%] xl:w-[24%]`.

### Units
- **All storage is metric.** kg for weight, meters for distance, cm for height.
- Convert ONLY at display time via `lib/units.ts`.
- Default weight in active session is **2.5 kg / 5 lb** (not 0).

---

## 7. AI agent layer

### Two key paths
- `lib/agent/runner.ts` → `runAgent()` — uses user's Gemini key. For Coach
  chat (now non-stream `generate()`), designProgram, swapExercise, weeklyRecap,
  plateauBreaker.
- `lib/agent/onboardingRunner.ts` → `runOnboardingAgent()` — uses bundled
  `EXPO_PUBLIC_ANVIL_ONBOARDING_KEY`, capped at 3 runs per device via
  `useOnboardingUsage`. ONLY for the onboarding-program designer.

### Why Coach chat is non-stream
RN's Android fetch implementation buffers the response body — the
`@google/genai` SDK throws "Response body is empty" when its streaming code
path can't read incrementally. `app/coach/[id].tsx` now calls
`generate(prompt, { systemInstruction })` instead of `generateStream(...)`.
The "Thinking…" → "Replying…" badge + trailing ▌ caret carry the loading UX.
Don't switch back to streaming without a confirmed fix for RN's fetch.

### AgentError union (8 kinds)
```ts
| { kind: 'missing-key' }
| { kind: 'rate-limit'; details?: string }
| { kind: 'validation'; details: string }
| { kind: 'network'; details: string }
| { kind: 'safety-block'; details?: string }   // empty response from Gemini (safety filter or finish reason)
| { kind: 'timeout'; details?: string }         // 30s withTimeout fired
| { kind: 'not-ready'; details?: string }       // ContextNotReadyError thrown by buildAthleteContext
| { kind: 'unknown'; details: string };
```
`errorToMessage(e)` returns user-readable copy for each.

### buildAthleteContext()
Throws `ContextNotReadyError(missing)` if any of session/profile/body/programs
stores hasn't rehydrated yet. Caller must catch + handle (runAgent does;
coach/[id].tsx does manually). `isAthleteContextReady()` exposed for callers
that want to gate UI before invoking.

### Gemini timeouts
Every `generate` / `generateOnboarding` call is wrapped in `withTimeout(p, 30_000)`.
On timeout: `GeminiTimeoutError` is thrown. Streaming-iter calls aren't wrapped
(can't cancel an async iterator easily) but Coach chat doesn't use streaming
anyway. Orphaned timed-out requests may still consume free-tier quota —
acceptable tradeoff to free the UI.

### Structured output, not function calling
All non-chat agents request JSON output matching a Zod schema. The runner:
1. Prepends `COACH_SYSTEM_PROMPT`
2. Appends `buildAthleteContext()` for personalization
3. Appends the agent-specific instructions + JSON schema
4. Asks for "ONLY JSON, no markdown fences"
5. Strips code fences defensively, JSON.parse, Zod validate
6. Returns `{ ok: true, value: T } | { ok: false, error: AgentError }`

### System prompt
`lib/prompts/coach.ts` is the runtime mirror of `docs/prompts/coach-system.md`.
**Rewritten this session** — broader scope (nutrition principles, Anvil
feature knowledge) but hard safety rails kept (no medical diagnosis,
no PEDs/clinical dosing, no extreme cuts, mental-health crisis → professional).
Dropped the canned "Sorry — I only answer training questions" refusal.
Anti-jailbreak intact.

### Adding a new agent
1. Define the Zod schema + JSON_SCHEMA mirror in `lib/agent/schemas.ts`
2. Write `lib/agent/{name}.ts` that builds the prompt and calls `runAgent`
3. Add a screen at `app/coach/{name}.tsx` that triggers the agent and renders the result
4. Wire from `app/(tabs)/coach.tsx` as an `IconActionChip` (icon + 1-word label)

---

## 8. What's shipped (by version)

```
v1.0.0  Initial cut — core surfaces working
v1.1.0  Library polish + units consistency + DB sync + Swiss-army tools
v1.2.0  Onboarding agent + free-tier shared key + responsive web + achievements
        + plateau breaker + custom-exercise CRUD
v1.2.1  Hydration race fix + PR flash + deload suggestion
v1.3.0  Bug fixes + tab restructure (Train/Body/Coach/Tools/You) + Settings regroup

v1.4.0  ★ CURRENT — Major bug-hunt + flow polish session (commits p1–p11):
  p1  Onboarding cap reset, /coach route collision fix (coach/index → coach/threads),
      anvil silhouette tools icon, PrFlash reduced-motion + live region, gemini
      empty-response error, persistent "Browse programs" entry.
  p2  Data-safety: sync.ts Zod-validates restore + atomic snapshot/rollback.
      _hasHydrated added to session/profile/body/programs stores. buildAthleteContext
      throws ContextNotReadyError. Gemini calls wrapped in 30s timeout.
      auth.ts surfaces authError. account.tsx meta state = discriminated union.
  p3  Soreness redesign (vertical 1.5× — later reverted in p11), shared CloseButton,
      Stepper a11y (single adjustable role + actions, hides nested Pressables),
      useKeyboardShortcuts skips when screen reader on.
  p4  Three-mode feedback: silent / haptic / anvil. expo-av wiring. Settings v2
      with migration from hapticsEnabled bool. WAV samples generated.
  p5  IconActionChip component. Coach + Body action rows compressed to chip clusters.
      New icons: MobilityBrut, MeasureBrut, DesignBrut, PlateauBrut, KeyBrut.
  p6  9 bug fixes: icon button shadows (ported Button pattern to IconActionChip),
      train dedupe, builder loads from /builder?programId=X&workoutId=Y via new
      loadFromProgramWorkout() action, Stepper precision crash (round
      accessibilityValue.now to int for Android JNI), firestore.rules library/v1/*
      rule, equipmentGroupedByCategory iterates all 34, equipment image padding,
      threads page declutter, clickable recents on Coach tab.
  p7  COACH_SYSTEM_PROMPT rewritten (broader scope + Anvil feature knowledge),
      coach/[id] streaming polish (yield-between-chunks, honest "Thinking…"
      / "Replying…" badge + ▌ caret), onboarding glossary "ASK THE COACH" tip card.
  p8  Anvil sounds upgraded: modal synthesis with broadband attack noise.
      scripts/generate-anvil-sounds.mjs + scripts/source-anvil-sounds.md.
  p9  Markdown rendering (components/ui/Markdown.tsx + stripMarkdown). Coach chat
      switched from generateStream to non-stream generate() (fixes Android
      "Response body is empty"). Soreness chip-based picker. Cardio timer 128px
      display. Train "Quick start" section always visible with [Programs][Custom][Cardio].
  p10 CloseButton migrated to 31 files (38 inline close buttons → 1 shared component).
      Net -509 / +86 lines.
  p11 Cardio timer scrollable, soreness diagrams horizontal again (now that chips
      handle input), Account screen actionable setup card when GOOGLE_WEB_CLIENT_ID
      missing on native (replaces tiny red text under disabled button).
```

Full commit history: `git log --oneline`.

---

## 9. Environment variables

Documented inline in `.env.example`. Required for full feature set:

| Var | Purpose | Required? |
|---|---|---|
| `EXPO_PUBLIC_FIREBASE_API_KEY` + project/auth/etc. | Firebase Auth + Firestore | Yes for cloud sync; rest works without |
| `EXPO_PUBLIC_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY` | App Check on web | Optional |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | **Native Google sign-in** (Expo Go on Android) | Optional — web sign-in works without it via Firebase popup |
| `EXPO_PUBLIC_DEV_GEMINI_API_KEY` | Dev-only Gemini override | Optional |
| `EXPO_PUBLIC_ANVIL_ONBOARDING_KEY` | Shared onboarding-only Gemini key | Required for AI onboarding (bundled fallback works without) |
| `EXPO_PUBLIC_SENTRY_DSN` | Sentry | Optional |

User has these set in `.env.local`. Do NOT commit that file.

**Firestore service account** (for `scripts/seed-firestore.mjs`) lives in
`firebase-service-account.json` at project root — also gitignored.

**Common env footgun**: changing `.env.local` requires `npx expo start -c`
(cache-clear) to bundle the new value. Forgetting this is the #1 cause of
"missing env" errors that don't go away after editing the file.

---

## 10. Footguns / lessons learned

1. **`Google.useAuthRequest({ clientId: undefined })` crashes the entire
   route**, even if you never call `promptAsync()`. Fix in `lib/auth.ts`:
   pass `EFFECTIVE_CLIENT_ID` (placeholder string when env var unset),
   then gate the actual signIn via `missingClientId` flag.

2. **PR flash repeated rapidly** because `onDone` prop was a new function
   identity each parent render. ALWAYS `useCallback` for stable callbacks
   passed to animated children. PrFlash drops `onDone` from its deps array.

3. **Hydration race**: persisted Zustand stores have empty defaults during
   the first render before AsyncStorage rehydrates. **7 stores have
   `_hasHydrated` now**: session, profile, body, programs, onboarding,
   library, achievements. Pattern: gate side-effects on the flag.
   `buildAthleteContext()` throws `ContextNotReadyError` if any of its
   source stores isn't hydrated — caller must catch it.

4. **`tintColor` on `<Image>` flattens grayscale/anti-aliasing** to a single
   color. Don't use it on equipment PNGs.

5. **Custom programs/exercises live in their own Zustand stores**
   (`usePrograms.savedPrograms`, `useCustomExercises.exercises`), NOT in the
   library. The repo (`lib/repo/library.ts`) merges them.

6. **`react-native-svg` duplicate-view crash** from a nested copy pulled by
   `react-native-body-highlighter`. The `overrides` block in `package.json`
   pins to `15.8.0`. Don't remove it.

7. **`useFonts({})` with empty object silently fails** — explicit weight
   registration required for every variant we use.

8. **Bottom tabs cap at 5.** Plan tab folded into Train; file kept hidden
   via `href: null` in `(tabs)/_layout.tsx` for deep-link compatibility.

9. **Firebase Spark plan no longer includes Storage.** Whole export fits in
   a single Firestore doc (`users/{uid}/cloud/backup`).

10. **Coach key state on native** is NOT refreshed by `useEffect(..., [])`
    when the user navigates back from `/coach/key`. Use `useFocusEffect`.

11. **The `as never` casts** on `router.push()` calls are because typed
    routes are disabled.

12. **Stepper `accessibilityValue.now` MUST be `Math.round(value)`**.
    Android's JNI bridge converts `now` to Java `long`. Passing fractional
    (79.5 kg bodyweight, 7.25h sleep) crashes Hermes with
    "Loss of precision during arithmetic conversion: (long) 79.5".
    Precise value lives in the `text:` field.

13. **`react-native-body-highlighter` touch handling drops paths on Android.**
    Soreness selection uses a 44pt chip grid; the body diagrams are decorative
    (`pointerEvents="none"`). DON'T re-enable `onBodyPartPress` without
    fixing the underlying library issue.

14. **Coach chat must NOT use `generateStream` on Android.** RN's Android
    fetch buffers the body and the SDK throws "Response body is empty".
    Use `generate(prompt, { systemInstruction })` and show a loading
    affordance. Streaming on web technically works but isn't worth the
    cross-platform divergence.

15. **Gemini responses are MARKDOWN by default.** Render them via
    `<Markdown>{content}</Markdown>` from `components/ui`. For chat-list
    previews / truncated snippets use `stripMarkdown()`.

16. **firestore.rules MUST include `library/{version}/{collection}/{doc}`
    public read.** Without it `syncLibrary` throws "insufficient permissions"
    on unauthenticated devices. Run `firebase deploy --only firestore:rules`
    after any rule edit.

17. **`Screen scroll={false}` cuts off content** that exceeds viewport.
    Cardio interval timer hit this — Setup section pushed buttons below the
    fold. Default `Screen` (scroll=true) for any page that might overflow.

18. **Restoring an older cloud backup** with `hapticsEnabled: boolean`
    instead of `feedbackMode` works — `lib/sync.ts` migrates legacy field
    on restore (`true → 'haptic'`, `false → 'silent'`). Don't break this.

19. **The shared onboarding Gemini key (`EXPO_PUBLIC_ANVIL_ONBOARDING_KEY`)
    is per-device capped at 3 lifetime runs.** The "Run onboarding again"
    settings action resets the counter (without the reset, the dev / re-onboarding
    user gets stuck at "AI CAP REACHED").

---

## 11. What's deferred (and the unblock for each)

| Item | Status | What unblocks it |
|---|---|---|
| Voice-mode session logging | Deferred | Needs native STT module → requires EAS Dev Build, not Expo Go |
| Health Connect / Google Fit | Deferred | Same — EAS Dev Build dependency |
| Diet planner agent | Out of scope for v1 | Coach now answers macro / nutrition principle questions; full meal-planner is v2+ |
| Macrocycle planner agent | Out of scope for v1 | 12-week phase blocks |
| Sidebar nav on desktop web | Punted | Bottom tabs at wider column work fine on desktop for now |
| iOS build | Never | No Apple Dev account by design |
| **Real anvil samples** | Synthesized in place | See `scripts/source-anvil-sounds.md` — curl + ffmpeg drop-in |
| **True streaming Coach replies on Android** | Non-stream fallback in place | Needs a different HTTP client that supports body streaming on RN-Android (react-native-sse, react-native-fetch-blob, or a custom EventSource) |

---

## 12. Known polish opportunities (low priority but visible)

- `app/library/custom-new.tsx` file name is stale — also handles edit via
  `?editId=`. Rename to `custom-form.tsx` for clarity.
- Custom exercise picker has 33 equipment chips + 21 muscle chips — no
  filter input. Quick search would halve interaction time.
- Equipment specs `equipmentInfo*.ts` could store length values typed
  (cm + ft/in) — currently strings.
- Profile completeness chip on `(tabs)/you.tsx` doesn't credit `weightKg`
  (only persists to body store, not profile).
- Analytics dashboard at lg+ could go 2-col.
- First-PR-ever deserves a longer celebration moment (current PrFlash is
  the same 1.4s overlay regardless).
- Tools tab is 5 plain numbered cards — could differentiate visually with
  small icons per tool (plate / calc / chart / pie / clock).
- Equipment library tiles are text + count only — could include small
  thumbnail of the equipment PNG.
- Builder `FirstRunPrompt` is functional but plain — could welcome the
  user more deliberately when they tap "Build a custom workout".
- Synthesized anvil sounds are functional but bland — real CC0 samples
  from freesound.org / pixabay would be a significant quality bump
  (see `scripts/source-anvil-sounds.md`).

---

## 13. How to find X — quick reference

| Want to... | Look at |
|---|---|
| Add a new tab route | `app/(tabs)/_layout.tsx` + a new file at `app/(tabs)/{name}.tsx` |
| Add a sub-route inside a tab | Sub-folder at `app/{name}/{slug}.tsx` (won't show in bar) |
| Add a header close button | `<CloseButton />` from `@/components/ui`. Don't inline `<Pressable><CloseBrut/></Pressable>`. |
| Add a chip-style action button | `<IconActionChip icon={...} label="..." accessibilityLabel="..." onPress={...} />` |
| Render markdown text | `<Markdown>{content}</Markdown>` from `@/components/ui`. Use `stripMarkdown()` for previews. |
| Add an exercise field | `lib/types.ts` `Exercise` type, then propagate |
| Add a new equipment slug | `lib/types.ts` `Equipment` union, `EQUIPMENT_LABELS` map, `EQUIPMENT_CATEGORY` map, add an entry to one of `equipmentInfo*.ts`, drop a PNG at `assets/equipment/{slug}.png` |
| Add a brutalist icon | New function in `components/ui/icons/BrutalistIcons.tsx` — only `Rect`/`Line`/`Polygon`/`Path`, square caps, miter joins, 24×24 viewBox |
| Add a new AI agent | `lib/agent/schemas.ts` (Zod) → `lib/agent/{name}.ts` (prompt + runAgent call) → `app/coach/{name}.tsx` (UI) → wire from `(tabs)/coach.tsx` as `IconActionChip` |
| Add a milestone | New entry in `lib/achievements/definitions.ts` ACHIEVEMENTS array |
| Format a weight for display | `formatWeight(kg, unit, opts)` from `lib/units.ts` |
| Read user's unit preference | `useSettings((s) => s.units.weight)` |
| Run keyboard shortcut on web | `useKeyboardShortcuts({ ' ': handler })` from `lib/useKeyboardShortcuts.ts` (now SR-aware) |
| Trigger feedback (haptic OR anvil sound) | `haptic.{light/medium/heavy/success/warning/error/selection}` from `lib/haptics.ts` |
| Respect reduced-motion | `useReducedMotion()` from `lib/useReducedMotion.ts` — true if OS reduce-motion is on |
| Show a toast | `useToast()` from `@/components/ui`, then `toast.show({ kind, message })` |
| Add Zustand store with hydration guard | persist + `_hasHydrated: boolean` + `onRehydrateStorage` setter + partialize. Pattern in `lib/store/session.ts`. |
| Detect screen reader on/off | `AccessibilityInfo.isScreenReaderEnabled()` + `addEventListener('screenReaderChanged', ...)` |
| Regenerate anvil sounds | `node scripts/generate-anvil-sounds.mjs` (edits the WAVs in place) |
| Deploy Firestore rule changes | `firebase deploy --only firestore:rules` |

---

## 14. User's stated preferences (collected over the project)

These came up enough that the next session should respect them:

- **Direct, terse responses.** Skip preamble. Skip recapping unless asked.
- **Anti-template UI.** Every surface should be opinionated, not stock.
- **Light theme default.** Already set. Don't change.
- **Feedback mode default is 'haptic'.** Already set. Don't change. User can switch to 'anvil' or 'silent' in You → Feedback.
- **Android-primary, no iOS.** Skip iOS-specific concerns.
- **Free tier everything.** No paid SaaS recommendations.
- **kg + km defaults** in Settings — user is metric. Toggle for lb/mi exists.
- **Brutalist > pretty.** When in doubt go more brutalist, never softer.
- **Never break what works.** Run `npx tsc --noEmit` after every batch. Commit per logical batch, not per file.
- **Push back when an idea has tradeoffs.** Don't just execute — flag costs (read quota, build complexity, etc.) and let user decide.
- **Maximum quality, don't leave it unfinished or buggy.** Spent time deliberately is welcome; half-shipping isn't.

---

## 15. Suggested first session for the next Claude

1. Read this file top-to-bottom (10–15 min)
2. `git log --oneline | head -25` to see what's recent
3. `npx tsc --noEmit` to confirm green starting state
4. If you haven't already, `firebase deploy --only firestore:rules` to push
   the `library/v1/*` public-read rule (only matters if the user reports
   "library sync — insufficient permissions").
5. Ask the user what they want to work on. Don't propose work unsolicited.

If the user says "what's left to do":
- §11 (deferred) and §12 (polish opportunities) are the known items.
- Beyond that, ask.

If the user reports a bug:
- Trace through the relevant files using §4 + §13 as your map.
- Reproduce the issue mentally before grepping code.
- **§10 footguns first** — chances are it's already documented.
- Fix with the smallest viable change. Don't refactor surrounding code.

If the user asks for a new feature:
- Check §4 for where it goes structurally.
- Check §10 for related footguns.
- Sketch the plan in 3–5 bullets before coding.
- Run tsc after every major edit. Commit per logical step.

If the user gives feedback that's broader than a single bug:
- Propose a batched plan with severity-ranked items.
- Get sign-off before executing (user has been explicit they want plans
  upfront for non-trivial batches; "looks good go ahead" is the green light).

Good luck. The user's a strong collaborator — be useful, be direct, and
respect the brutalist aesthetic.
