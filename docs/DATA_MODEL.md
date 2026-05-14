# Anvil · Data Model

> Firestore schema, security rules, and seed strategy. Read `DESIGN.md` first for the feature context.

---

## 1. Design principles

1. **Flat collections, not deep nests.** Firestore queries don't filter well across nested subcollections. Each entity gets its own root-or-near-root collection.
2. **Denormalize for read-speed.** Sessions store a minimal program reference; programs don't enumerate sessions. List queries should never need joins.
3. **User-scoped under `users/{uid}/`.** Almost everything lives under the user's namespace so security rules are dead simple (`request.auth.uid == uid`).
4. **Globals are read-only.** `exercises_global/` is seeded from the open exercise databases and never written by users.
5. **Server timestamps for ordering.** All docs have `createdAt` and `updatedAt` set with `serverTimestamp()` so offline-written docs sort correctly after sync.

---

## 2. Collection map

```
exercises_global/{exerciseId}                       ← read-only, seeded once
programs_global/{programId}                         ← read-only template programs

users/{uid}                                         ← profile
users/{uid}/programs/{programId}                    ← user's programs (incl. cloned from globals)
users/{uid}/exercises/{exerciseId}                  ← user-custom exercises
users/{uid}/sessions/{sessionId}                    ← workout sessions (strength + cardio)
users/{uid}/bodyMetrics/{yyyy-mm-dd}                ← one doc per day, doc ID = ISO date
users/{uid}/measurements/{yyyy-mm}                  ← monthly measurements
users/{uid}/mobilitySessions/{sessionId}            ← mobility routine completions
users/{uid}/prs/{prId}                              ← personal records
users/{uid}/coachThreads/{threadId}                 ← AI chat threads
users/{uid}/coachThreads/{threadId}/messages/{msgId}← chat messages (only nest we keep)
users/{uid}/coachRecaps/{yyyy-Www}                  ← weekly recaps, doc ID = ISO week
users/{uid}/secrets/keys                            ← gemini API key envelope (never read by rules)
```

---

## 3. Document shapes

All TypeScript shapes below; Firestore reflects them as-is.

### 3.1 `users/{uid}` — Profile

```ts
type User = {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  units: { weight: 'kg' | 'lb'; distance: 'km' | 'mi' };
  bodyMap: { gender: 'male' | 'female' };
  theme: 'light' | 'dark' | 'system';
  schedule: { daysPerWeek: 3 | 4 | 5 | 6; sessionMinutes: number };
  goals: Array<'strength' | 'hypertrophy' | 'conditioning' | 'weight-loss' | 'mobility' | 'general'>;
  experience: 'novice' | 'intermediate' | 'advanced';
  equipment: Array<'barbell' | 'dumbbells' | 'machines' | 'cables' | 'bodyweight' | 'bands' | 'kettlebells' | 'pull-up-bar'>;
  activeProgramId: string | null;          // points to users/{uid}/programs/{id}
  notifications: {
    checkInTime: string;                   // "09:00"
    recapDay: 'monday' | ...;
    pushEnabled: boolean;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

### 3.2 `exercises_global/{exerciseId}` — Public exercise library

Seeded once from `yuhonas/free-exercise-db` + `ExerciseDB`. Read-only.

```ts
type GlobalExercise = {
  id: string;                              // slug, e.g. "barbell-bench-press"
  name: string;
  aliases: string[];                       // ["bench", "flat bench"]
  category: 'strength' | 'plyometrics' | 'cardio' | 'mobility' | 'stretching';
  primaryMuscles: MuscleGroup[];           // ['chest']
  secondaryMuscles: MuscleGroup[];         // ['triceps', 'front-deltoids']
  equipment: Equipment[];
  level: 'beginner' | 'intermediate' | 'advanced';
  force: 'push' | 'pull' | 'static';
  mechanic: 'compound' | 'isolation';
  instructions: string[];                  // numbered steps
  media: {
    gifUrl?: string;                       // ExerciseDB-hosted GIF
    imageUrls?: string[];                  // free-exercise-db static images
    lottieAssetKey?: string;               // points to data/lottie/{key}.lottie for hero exercises
  };
  source: 'exercisedb' | 'free-exercise-db' | 'manual';
};

type MuscleGroup =
  | 'chest' | 'upper-back' | 'lower-back' | 'lats' | 'traps'
  | 'front-deltoids' | 'side-deltoids' | 'rear-deltoids'
  | 'biceps' | 'triceps' | 'forearms'
  | 'quads' | 'hamstrings' | 'glutes' | 'calves'
  | 'abs' | 'obliques' | 'hip-flexors' | 'adductors' | 'abductors'
  | 'neck';

type Equipment =
  | 'barbell' | 'dumbbells' | 'machines' | 'cables' | 'bodyweight'
  | 'bands' | 'kettlebells' | 'pull-up-bar' | 'medicine-ball' | 'foam-roller';
```

### 3.3 `programs_global/{programId}` — Template programs

Seeded once. Examples: `ppl-classic`, `upper-lower-4x`, `531-bbb`, `greyskull-lp`, `starting-strength`, `rr-calisthenics`.

```ts
type GlobalProgram = {
  id: string;
  name: string;
  description: string;
  author: string;                          // "Jim Wendler" etc.
  weeksPerMesocycle: number;
  daysPerWeek: 3 | 4 | 5 | 6;
  goals: User['goals'];
  experienceLevel: User['experience'];
  weeks: WeekTemplate[];
};

type WeekTemplate = {
  weekIndex: number;                       // 1..N
  label?: string;                          // "Accumulation", "Deload"
  days: DayTemplate[];
};

type DayTemplate = {
  dayIndex: number;                        // 1..7, sparse (only training days)
  label: string;                           // "Push", "Pull A", "Legs"
  type: 'strength' | 'cardio' | 'mobility' | 'rest';
  blocks: BlockTemplate[];
};

type BlockTemplate = {
  id: string;
  kind: 'straight' | 'superset' | 'amrap' | 'emom' | 'circuit' | 'interval';
  exercises: ExercisePrescription[];
  restSeconds?: number;
  rounds?: number;                         // for amrap/emom/circuit
  durationSeconds?: number;
};

type ExercisePrescription = {
  exerciseRef: string;                     // exercises_global id, or users/{uid}/exercises id
  sets: SetPrescription[];
  notes?: string;
};

type SetPrescription = {
  reps?: number | { min: number; max: number };
  loadKind: 'absolute-kg' | 'percent-1rm' | 'rpe' | 'rir' | 'bodyweight';
  loadValue?: number;                      // 80kg, 75 (=75% 1RM), 8 (=RPE8)
  tempo?: string;                          // "3-1-1-0"
  durationSeconds?: number;                // timed sets (planks etc.)
  amrap?: boolean;                         // true = "as many as possible"
};
```

### 3.4 `users/{uid}/programs/{programId}` — User's programs

A user's program is either a clone of a global template or built from scratch. Same shape as `GlobalProgram` plus user-specific fields:

```ts
type UserProgram = GlobalProgram & {
  clonedFrom?: string;                     // programs_global id if cloned
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate?: Timestamp;                   // when activated
  currentWeek?: number;                    // 1..N, for "Today" computation
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

### 3.5 `users/{uid}/sessions/{sessionId}` — Workout sessions

The most-written collection. Each session is one workout (strength or cardio).

```ts
type Session = {
  id: string;
  userId: string;
  type: 'strength' | 'cardio' | 'mobility' | 'mixed';
  status: 'planned' | 'in-progress' | 'completed' | 'skipped';
  // Source
  programRef?: { programId: string; weekIndex: number; dayIndex: number };
  templateRef?: DayTemplate;               // snapshot at start, so future program edits don't mutate history
  // Execution
  startedAt?: Timestamp;
  completedAt?: Timestamp;
  durationSeconds?: number;
  // Strength
  blocks: LoggedBlock[];
  // Cardio
  cardio?: {
    sport: 'run' | 'cycle' | 'row' | 'erg' | 'walk' | 'hiit' | 'circuit';
    durationSeconds: number;
    distanceMeters?: number;
    avgHr?: number;
    maxHr?: number;
    intervals?: Array<{ paceSecPerKm?: number; durationSeconds: number; rest?: number }>;
  };
  // Subjective
  notes?: string;
  subjectiveRpe?: number;                  // overall session 1-10
  // Sync
  syncedAt?: Timestamp;
  createdAt: Timestamp;                    // for sort
  updatedAt: Timestamp;
};

type LoggedBlock = {
  id: string;
  kind: BlockTemplate['kind'];
  exercises: LoggedExercise[];
  notes?: string;
};

type LoggedExercise = {
  exerciseRef: string;                     // exercises_global id
  sets: LoggedSet[];
  restSecondsActual?: number[];            // measured rest between sets
  isPr?: boolean;                          // any set in this exercise hit a PR
  notes?: string;
};

type LoggedSet = {
  index: number;                           // 1-based within exercise
  reps?: number;
  weightKg?: number;                       // always kg in storage, convert on display
  rpe?: number;                            // 1-10
  rir?: number;                            // reps-in-reserve
  tempo?: string;
  durationSeconds?: number;
  distanceMeters?: number;
  completed: boolean;
  skipped?: boolean;
  loggedAt: Timestamp;
};
```

### 3.6 `users/{uid}/bodyMetrics/{yyyy-mm-dd}` — Daily check-in

One doc per day. Doc ID = ISO date string (e.g. `2026-05-14`).

```ts
type DailyCheckin = {
  date: string;                            // yyyy-mm-dd
  bodyweightKg?: number;
  sleepHours?: number;
  readiness?: number;                      // 1-10
  soreness?: Partial<Record<MuscleGroup, 1 | 2 | 3 | 4 | 5>>;
  notes?: string;
  derivedRecoveryScore?: number;           // 0-100, computed at write time
  createdAt: Timestamp;
};
```

### 3.7 `users/{uid}/measurements/{yyyy-mm}` — Monthly tape

One doc per month.

```ts
type Measurements = {
  yearMonth: string;                       // yyyy-mm
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  leftArmCm?: number;
  rightArmCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  leftCalfCm?: number;
  rightCalfCm?: number;
  bodyFatPct?: number;
  notes?: string;
  createdAt: Timestamp;
};
```

### 3.8 `users/{uid}/prs/{prId}` — Personal records

Computed and written by the app when a new PR is detected during set logging.

```ts
type PR = {
  id: string;
  exerciseRef: string;
  category: 'rep-max';                     // future: 'weight-for-reps', 'duration'
  reps: 1 | 3 | 5 | 8 | 12;                // canonical rep-PR buckets
  weightKg: number;
  achievedAt: Timestamp;
  sessionId: string;                       // ref to session
  setId: string;
  previousWeightKg?: number;
  createdAt: Timestamp;
};
```

### 3.9 `users/{uid}/coachThreads/{threadId}` — AI conversations

```ts
type CoachThread = {
  id: string;
  title: string;                           // auto-derived from first message
  topic: 'general' | 'program' | 'exercise' | 'recovery' | 'recap';
  pinned: boolean;
  modelUsed: 'gemini-2.5-flash-lite' | 'gemini-2.5-flash';
  totalTokens?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Subcollection: `messages/{msgId}`

```ts
type CoachMessage = {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  // For model responses
  citations?: Array<{ kind: 'session' | 'pr' | 'program'; ref: string }>;
  // Tool-call style data (e.g. suggested program edit)
  payload?: { kind: 'program-edit-suggestion'; programId: string; diff: any } | { kind: 'exercise-swap'; from: string; to: string };
  createdAt: Timestamp;
};
```

### 3.10 `users/{uid}/coachRecaps/{yyyy-Www}` — Weekly recap

```ts
type WeeklyRecap = {
  weekId: string;                          // ISO week, e.g. "2026-W19"
  weekStartsAt: Timestamp;
  weekEndsAt: Timestamp;
  summary: {
    sessionsPlanned: number;
    sessionsCompleted: number;
    totalVolumeKg: number;
    volumeByMuscle: Partial<Record<MuscleGroup, number>>;
    prs: string[];                         // PR ids hit this week
    avgRpe?: number;
  };
  narrative: string;                       // Gemini-generated 200-300 words
  suggestions: Array<{
    kind: 'add-set' | 'drop-set' | 'deload' | 'swap-exercise' | 'increase-load';
    description: string;
    targetRef?: string;                    // exercise or session ref
    accepted?: boolean;                    // null=pending, true=applied, false=rejected
  }>;
  generatedAt: Timestamp;
  deliveredAt?: Timestamp;
};
```

### 3.11 `users/{uid}/secrets/keys` — Gemini key (encrypted at rest by Firestore)

```ts
type Secrets = {
  geminiApiKey: string;                    // never logged, never sent to coach prompts
  geminiKeyAddedAt: Timestamp;
  preferredModel: 'gemini-2.5-flash-lite' | 'gemini-2.5-flash';
};
```

> **Note:** for personal use, keeping the key in Firestore (private to user) is acceptable; for additional safety we also cache in `SecureStore` on device and treat Firestore as the source of truth on first run.

---

## 4. Firestore security rules (v1)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper: is this the signed-in user?
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }

    // Global libraries — anyone signed-in can read; no one writes
    match /exercises_global/{exerciseId} {
      allow read: if request.auth != null;
      allow write: if false;
    }
    match /programs_global/{programId} {
      allow read: if request.auth != null;
      allow write: if false;
    }

    // User namespace — only owner can touch their own data
    match /users/{uid} {
      allow read, write: if isOwner(uid);

      match /{document=**} {
        allow read, write: if isOwner(uid);
      }
    }
  }
}
```

**Notes:**
- Rules are intentionally simple for v1. We don't validate doc shape in rules — we rely on TypeScript and Zod at the client.
- For v2 (if sharing/social), we'd add shape validation and granular per-collection rules.
- App Check is enforced separately at the Firebase project level (Play Integrity on Android, reCAPTCHA on web).

---

## 5. Indexes

Most queries are single-field and don't need composite indexes. Indexes we'll build during development:

| Collection | Composite index | Why |
|---|---|---|
| `users/{uid}/sessions` | `(status, completedAt desc)` | "recent completed sessions" |
| `users/{uid}/sessions` | `(type, startedAt desc)` | filter by type in history |
| `users/{uid}/prs` | `(exerciseRef, reps, weightKg desc)` | PR lookups per exercise/rep bucket |
| `users/{uid}/coachThreads` | `(pinned desc, updatedAt desc)` | chat list sort |

Firestore auto-prompts to create these during dev. We commit `firestore.indexes.json` after first use.

---

## 6. Seed strategy

### Exercise library (`exercises_global`)

Run **once** during initial setup via `scripts/seed-exercises.ts`:

1. Download `exercises.json` from `yuhonas/free-exercise-db` (873 exercises, PD)
2. Download `exercises.json` from `ExerciseDB` (1300+, MIT) — preferred for GIFs
3. Merge: prefer ExerciseDB for the same exercise (better media), fall back to free-exercise-db for missing entries
4. Normalize to `GlobalExercise` shape (especially `MuscleGroup` enum mapping)
5. Batch-write 500 docs at a time to Firestore (Firestore batch limit)
6. Confirm count via Firestore console

Total: ~1,500 exercises after dedupe.

### Template programs (`programs_global`)

Hand-curated 6 programs as TypeScript modules in `data/programs/*.ts`, each exporting a `GlobalProgram` literal. Script writes them to Firestore.

| Program | Days/wk | Best for |
|---|---|---|
| `ppl-classic` | 6 | Hypertrophy, intermediate |
| `upper-lower-4x` | 4 | Strength + hypertrophy balance |
| `531-bbb` | 4 | Wendler 5/3/1 + Boring But Big |
| `greyskull-lp` | 3 | Novice linear progression |
| `starting-strength` | 3 | Pure novice strength |
| `rr-calisthenics` | 3-6 | r/bodyweightfitness Recommended Routine |

### Lottie hero animations

25 selected big lifts — bench, deadlift, squat, OHP, pull-up, dip, row, RDL, hip thrust, lunge, lat pulldown, tricep pushdown, bicep curl, hammer curl, lateral raise, calf raise, leg curl, leg extension, plank, hanging leg raise, dead-hang, push-up, pistol squat, muscle-up, single-arm row.

Downloaded under CC0/CC-BY from LottieFiles + VectorFitExercises. Stored in `data/lottie/{slug}.lottie`. Referenced by `lottieAssetKey` on `GlobalExercise`.

---

## 7. Migration plan

For v1: none. We start at zero docs.

For future schema changes:
- Additive changes: just deploy (TS type widens; old docs still read)
- Breaking changes: write a `scripts/migrate-2026-mm.ts` that batch-updates affected docs
- Always keep a `schemaVersion` field on root user doc (start at `1`)

---

## 8. Data export shape

`/you/export` writes the full account to a single JSON file:

```ts
type ExportPayload = {
  exportedAt: string;
  schemaVersion: number;
  user: User;
  programs: UserProgram[];
  sessions: Session[];
  bodyMetrics: DailyCheckin[];
  measurements: Measurements[];
  mobilitySessions: MobilitySession[];
  prs: PR[];
  coachRecaps: WeeklyRecap[];
  // chat threads excluded by default; opt-in via toggle
};
```

CSV alternative emits one file per top-level collection.
