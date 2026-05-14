# Anvil · AI Coach Spec (Gemini)

> How Anvil uses Gemini 2.5 Flash-Lite to act as a coach without burning the free quota or making bad recommendations. Read `DESIGN.md` for product context and `DATA_MODEL.md` for schema.

---

## 1. Design philosophy

> **Templates + personalization beats pure generation.**

We don't ask Gemini to "design a 4-week program from scratch." Flash-Lite isn't reliable enough at long-form structured output, and we'd burn quota. Instead:

1. Anvil ships **6 hand-curated template programs** as code (5/3/1, PPL, UL, Greyskull, Starting Strength, RR).
2. Gemini's job is to **personalize** — pick starting weights from user history, substitute exercises for available equipment, adjust volume based on logged RPE.
3. Every AI output is shown as a **suggestion the user accepts or rejects.** Nothing changes silently.
4. Q&A is small-context (last 5 messages), grounded in the user's recent data.

This makes the system reliable, cheap, and trustworthy.

---

## 2. Capabilities (what Gemini does)

### 2.1 Program personalization

**Trigger:** User chooses a template program during onboarding or in Plan tab.

**Input:**
- Template `GlobalProgram` JSON
- User's `equipment[]`, `experience`, `goals[]`
- Last 4 weeks of sessions (compact: per-exercise top set load × reps)
- Body metrics (latest bodyweight)

**Output:** A `UserProgram` JSON where:
- Every `ExercisePrescription` either matches the template or is swapped for an equipment-compatible alternative
- Initial load values are concrete numbers (e.g. `80kg`, not `75% 1RM`) derived from user's training max or sensible novice defaults
- Notes field explains substitutions in plain text

**Token budget:** ≤ 8K input, ≤ 4K output. One call per personalization.

---

### 2.2 Adaptive weekly adjustment

**Trigger:** End-of-week (Sunday night) automatic, plus on-demand in Coach tab.

**Input:**
- Last week's sessions (sets logged with reps × load × RPE)
- Subjective recovery scores from daily check-ins
- Current program week + planned next week
- Last 3 weeks of trend data (compressed: weekly volume per muscle group)

**Output:** Array of `Suggestion` objects:

```ts
{
  kind: 'add-set' | 'drop-set' | 'deload' | 'swap-exercise' | 'increase-load',
  exerciseRef: 'barbell-bench-press',
  description: "Top set RPE averaged 9.5 over the last 3 sessions. Drop top set by 2.5kg this week to keep RPE in 8-8.5 target range.",
  rationale: { avgRpe: 9.5, weeksHigh: 3, target: 8.5 },  // for UI to render its own evidence chip
}
```

**Token budget:** ≤ 4K input, ≤ 2K output. One call per week.

---

### 2.3 Weekly recap (narrative)

**Trigger:** Monday 09:00 local (scheduled in app via local notification + run-on-launch fallback since no Cloud Functions).

**Input:**
- Last week's session summary stats (volume, PRs, completion rate)
- 4-week trailing trend (is volume rising/stable/falling?)
- Most-loaded muscle groups
- Notable PRs

**Output:** `WeeklyRecap.narrative` (200-300 words) — written in Anvil's voice: direct, second-person, no fluff. Plus 1-3 `Suggestion` items from §2.2 logic.

**Token budget:** ≤ 3K input, ≤ 800 output. One call per week.

**Caveat:** Recap generation requires the app to be opened at least once during Monday. If user opens it Tue/Wed, recap generates retroactively for the previous ISO week. No background tasks (free tier limitation).

---

### 2.4 Q&A chat

**Trigger:** User opens Coach tab and sends a message.

**Input:**
- Last 5 messages in thread (truncated if long)
- Compact user profile (experience, goals, equipment)
- Optional: referenced exercise/PR/session if user mentions one (we detect @mentions and inject the doc)

**Output:** Streaming text response. Hard rule: model is told to refer to programming principles, never make medical claims, and recommend a doctor for pain/injury questions.

**Token budget:** ≤ 4K input, ≤ 1.5K output streamed. Variable per turn.

---

### 2.5 Exercise substitution

**Trigger:** User taps "Swap this exercise" during a session or in Plan.

**Input:** Current exercise + user's equipment + reason (optional: "no rack today")

**Output:** Top 3 substitutes ranked, with a one-line "why" for each.

**Token budget:** ≤ 1K input, ≤ 500 output. Cached by `(exerciseId, equipment hash)` for 30 days so repeated swaps don't burn quota.

---

## 3. Model selection

| Use case | Default | Reason |
|---|---|---|
| Program personalization (one-shot, structured output) | `gemini-2.5-flash-lite` | Cheapest, structured-output mode keeps it on the rails |
| Adaptive adjustment | `gemini-2.5-flash-lite` | Same |
| Weekly recap narrative | `gemini-2.5-flash-lite` | Fine for 200-300 word natural language |
| Q&A chat | `gemini-2.5-flash-lite` | Default; user can switch to `gemini-2.5-flash` in Settings |
| Exercise substitution | `gemini-2.5-flash-lite` | |

**User override:** Settings → AI → Model. User picks Flash-Lite or Flash. We never default to Flash because of higher quota cost.

---

## 4. Free tier budget (Gemini AI Studio)

As of May 2026, the free tier on AI Studio for Flash-Lite is approximately:
- **Per minute:** 15 RPM, 250K TPM
- **Per day:** 1,500 RPD

**Anvil's expected daily call count (heavy use):**
| Activity | Calls/day |
|---|---|
| Q&A chat (5-10 turns) | 10 |
| Exercise swap (cached, max 2 misses/day) | 2 |
| Weekly recap (once on Monday) | 1/7 ≈ 0 |
| Adaptive adjustment (once on Sunday) | 1/7 ≈ 0 |
| Program personalization (rare, once every few weeks) | ~0 |
| **Total** | **~12/day** |

Well under the 1,500 RPD ceiling. **Headroom: 100x.** Even Premium-tier features stay free.

---

## 5. Prompt patterns

All prompts live in `lib/gemini/prompts/*.ts`. Each is a function `(input) => string` that returns the final prompt with input interpolated. Prompts are kept **short and structured** to minimize input tokens.

### 5.1 Program personalization prompt (sketch)

```
SYSTEM:
You are a strength coach. Output ONLY valid JSON matching the given schema.
Never include commentary outside the JSON. Use kilograms throughout.

INPUT:
Template: {compact JSON of GlobalProgram}
Athlete:
  - Experience: {experience}
  - Goals: {goals}
  - Equipment available: {equipment[]}
  - Recent top sets per exercise (last 4 weeks):
    {compact per-exercise summary}
  - Bodyweight: {bw}kg

TASK:
For each ExercisePrescription:
1. If the exercise requires equipment the athlete lacks, substitute with the closest viable alternative.
2. Set initial loadValue using the athlete's recent top sets (use rep-max calculator: estimated 1RM = weight × (1 + reps/30)). If no history, use bodyweight-relative defaults (novice: bench=0.5×bw, squat=0.7×bw, dl=0.8×bw, ohp=0.35×bw).
3. Add a short note field explaining each substitution.

OUTPUT_SCHEMA:
{ "weeks": [...same shape as input...] }
```

### 5.2 Recap narrative prompt (sketch)

```
SYSTEM:
You are Anvil's training journal coach. Write 200-300 words in second person.
Tone: direct, technical, no fluff, no medical advice. No emoji.

INPUT:
Last week summary:
  - {sessionsCompleted}/{sessionsPlanned} sessions completed
  - Total volume: {totalVolumeKg}kg ({deltaVsPriorWeek}% vs prior week)
  - Highest-volume muscle: {topMuscle}
  - PRs hit: {prList or "none"}
  - Avg RPE: {avgRpe}/10
Trailing 4-week trend:
  {compact weekly volume chart as text}

TASK:
Write a recap that:
1. Opens with the bottom-line (was this a good week?)
2. Identifies one strength and one weakness in the week's execution
3. Mentions any PRs by name
4. Closes with one concrete recommendation for next week
```

### 5.3 Q&A system prompt

```
You are Anvil's training assistant. Help the athlete with programming questions,
exercise selection, and form cues based on standard strength-training literature
(Westside, Conjugate, Tactical Barbell, Renaissance Periodization).

RULES:
- Never give medical advice. For pain/injury, recommend seeing a physiotherapist or doctor.
- Don't recommend supplements with specific doses.
- Keep answers under 200 words unless asked for depth.
- Be direct. Don't pad.
- When you cite the athlete's data, reference it explicitly ("your top bench set last Tuesday was 92.5×5").
```

---

## 6. Client implementation

### 6.1 SDK + key handling

```ts
// lib/gemini.ts
import { GoogleGenerativeAI } from '@google/genai';
import * as SecureStore from 'expo-secure-store';
import { useSecretsStore } from '@/lib/secrets';

let cached: GoogleGenerativeAI | null = null;

export async function getGenAI() {
  if (cached) return cached;
  const key = useSecretsStore.getState().geminiKey ?? await SecureStore.getItemAsync('gemini-key');
  if (!key) throw new MissingKeyError();
  cached = new GoogleGenerativeAI(key);
  return cached;
}
```

### 6.2 Error handling

| Error | UI response |
|---|---|
| `MissingKeyError` | Banner: "Add your Gemini AI Studio key to enable Coach features." → link to `/you/integrations` |
| 429 rate limit | Toast: "Coach is rate-limited. Try in a minute." Disable button for 60s. |
| 401 invalid key | Banner: "Your AI key seems invalid. Re-enter in Settings." |
| 5xx / network | Toast: "Couldn't reach Coach. Retrying..." Auto-retry up to 3× exponential backoff. |
| Schema validation failure (structured output) | Silent retry once with stricter prompt. If still fails, surface "Coach gave an unexpected response. Try rephrasing." |

### 6.3 Caching

- Exercise substitutions: keyed by `(exerciseId, equipment hash)`, 30-day TTL in AsyncStorage.
- Q&A chat is NOT cached (each turn is fresh context).
- Recap and personalization results stored in Firestore (already de facto cached).

### 6.4 Streaming

Q&A chat uses `generateContentStream()` to display tokens as they arrive. Other endpoints use `generateContent()` (one-shot).

---

## 7. Safety & guardrails

| Risk | Mitigation |
|---|---|
| Bad programming advice | Templates are hand-curated; Gemini only personalizes inside guardrails. Every suggestion shown as opt-in card. |
| Medical claims | System prompt forbids them. We display a one-line disclaimer in Coach tab. |
| Hallucinated user data | Q&A prompts include actual data; we never let Gemini invent training history. |
| Token budget runaway | Per-call cap at 4K output. Daily cap at 100 Gemini calls (configurable). |
| Key exfiltration | Key only used in client; never logged; never sent to Firestore as plaintext anywhere outside `users/{uid}/secrets/keys` (auth-gated). |
| Prompt injection from user chat | Q&A prompt isolates user content with delimiters; structured-output prompts use JSON schema validation. |

---

## 8. Testing

| Test | How |
|---|---|
| Prompt formatting | Snapshot tests of `prompts/*.ts` against representative inputs |
| Structured output schema | Zod validation of every JSON response; tests with mocked Gemini responses |
| Rate limit handling | Mock 429s in test, assert UI shows correct toast + disabled state |
| Missing key flow | Unset key, navigate to Coach, assert prompt banner |
| Cached substitution | Same input twice → second call is cache hit (no SDK call) |

---

## 9. Future hooks (out of v1, called out so we don't paint into a corner)

- **Function calling / tools.** When Anvil grows, Gemini can call typed tools (`getRecentSessions`, `applyProgramEdit`) instead of returning JSON. Requires schema-driven SDK use.
- **Voice mode.** Speech-to-text in active session ("Bench, 100, 5, RPE 8") — uses Web Speech API and `expo-speech`, no Gemini change.
- **Form check via video.** Out of scope; Flash-Lite isn't a vision model that's reliable enough for form analysis. Future Pro-class model only.
- **Multi-user / coach mode.** When two users share data, the AI can act as the human coach's assistant. Out of v1.
