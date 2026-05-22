import { useProfile, ageFromDob } from '@/lib/store/profile';
import { useBody } from '@/lib/store/body';
import { useSession, type CompletedSession } from '@/lib/store/session';
import { useSettings } from '@/lib/settings';
import { usePrograms } from '@/lib/store/programs';
import { useCustomExercises } from '@/lib/store/customExercises';
import { useCardio, CARDIO_SPORT_LABELS } from '@/lib/store/cardio';
import { useAchievements } from '@/lib/store/achievements';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { getProgramById as getProgram } from '@/lib/repo/library';
import { getExercise } from '@/lib/exerciseDb';
import { ACHIEVEMENTS } from '@/lib/achievements/definitions';
import { derivePrs } from '@/lib/analytics';
import { MUSCLE_LABELS } from '@/lib/types';

/**
 * Thrown by buildAthleteContext when one of the source stores hasn't
 * finished rehydrating from AsyncStorage yet. Without this guard, the AI
 * gets a context built from empty defaults (no profile, no history, no
 * PRs) and confidently produces wrong personalized output.
 */
export class ContextNotReadyError extends Error {
  constructor(missing: string[]) {
    super(`Athlete context not ready (still hydrating: ${missing.join(', ')}).`);
    this.name = 'ContextNotReadyError';
  }
}

/** Lightweight check used by callers that want to gate UI before invoking. */
export function isAthleteContextReady(): boolean {
  return (
    useProfile.getState()._hasHydrated &&
    useBody.getState()._hasHydrated &&
    useSession.getState()._hasHydrated &&
    usePrograms.getState()._hasHydrated &&
    useAchievements.getState()._hasHydrated
  );
}

const ISO_DATE = (ts: number): string => {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Format a duration in minutes:seconds (`64min`). */
const FMT_DUR = (secs: number): string => {
  const m = Math.round(secs / 60);
  return `${m}min`;
};

/** Resolve an exerciseRef to a display name, falling back to the slug. */
function nameFor(ref: string): string {
  return getExercise(ref)?.name ?? ref;
}

/** The single highest-load logged set from a completed exercise. */
function topSet(ex: CompletedSession['loggedExercises'][number]): { reps: number; weightKg: number } | undefined {
  let top: { reps: number; weightKg: number } | undefined;
  for (const s of ex.sets) {
    if (!top || s.weightKg > top.weightKg) {
      top = { reps: s.reps, weightKg: s.weightKg };
    }
  }
  return top;
}

/**
 * Compact, AI-consumable summary of the athlete and their current state.
 *
 * Coach replies are only as grounded as this context: when this object
 * doesn't include the active program's actual workouts, the model
 * hallucinates "your next workout is X" from training-data hearsay.
 * The shape below covers everything the in-app surfaces show, with a
 * size budget around 3-4 KB so the prompt cache stays warm.
 *
 * Privacy: this whole blob is sent to Gemini per chat turn. The user's
 * raw profile is included (gender, age, BW, injuries, notes) because the
 * Coach can't give grounded form/programming advice without it. Nothing
 * leaves the device through any other channel.
 */
export function buildAthleteContext(): string {
  const profileState = useProfile.getState();
  const bodyState = useBody.getState();
  const sessionState = useSession.getState();
  const programsState = usePrograms.getState();

  const missing: string[] = [];
  if (!profileState._hasHydrated) missing.push('profile');
  if (!bodyState._hasHydrated) missing.push('body');
  if (!sessionState._hasHydrated) missing.push('session');
  if (!programsState._hasHydrated) missing.push('programs');
  if (missing.length > 0) throw new ContextNotReadyError(missing);

  const profile = profileState.profile;
  const checkins = bodyState.checkins;
  const history = sessionState.history;
  const settings = useSettings.getState();
  const activeProgramId = programsState.activeProgramId;
  const activeProgram = activeProgramId ? getProgram(activeProgramId) : undefined;
  const savedPrograms = programsState.savedPrograms;
  const customExercises = useCustomExercises.getState().exercises;
  const cardio = useCardio.getState().sessions;
  const achievements = useAchievements.getState().unlocked;
  const draft = useWorkoutBuilder.getState().draft;

  const weightUnit = settings.units.weight;
  const distanceUnit = settings.units.distance;
  const age = ageFromDob(profile.dob);

  // Most-recent bodyweight from check-ins.
  const recentBw = (() => {
    const dates = Object.keys(checkins).sort().reverse();
    for (const d of dates) {
      const c = checkins[d];
      if (c?.bodyweightKg !== undefined) return c.bodyweightKg;
    }
    return undefined;
  })();

  const todayKey = ISO_DATE(Date.now());
  const todayCheckin = checkins[todayKey];

  // Last 7 check-ins summary (sleep avg, soreness areas, recovery avg).
  const recent7Checkins = Object.keys(checkins)
    .sort()
    .reverse()
    .slice(0, 7)
    .map((k) => checkins[k]!)
    .filter(Boolean);

  // Sessions in the last 28 days for activity-level grounding.
  const sessions28d = history.filter(
    (s) => Date.now() - s.completedAt < 28 * 24 * 60 * 60 * 1000,
  ).length;

  // Top 5 PRs.
  const prs = derivePrs(history).slice(0, 5);

  // Compute "next workout" using the same heuristic the Train tab shows so
  // the Coach can answer "what's next" without hallucination.
  let nextWorkoutLine: string | undefined;
  if (activeProgram && activeProgram.workouts.length > 0) {
    const workoutNames = new Set(activeProgram.workouts.map((w) => w.name));
    const sessionsForProgram = history.filter((s) =>
      workoutNames.has(s.workoutName),
    ).length;
    const idx = sessionsForProgram % activeProgram.workouts.length;
    const nw = activeProgram.workouts[idx];
    if (nw) {
      nextWorkoutLine = `Next up (rotation index ${idx + 1}/${activeProgram.workouts.length}): ${nw.name}`;
    }
  }

  const lines: string[] = ['# ATHLETE CONTEXT (private; do not echo back — ground replies in it)'];

  // ─── Identity ────────────────────────────────────────────────────────
  lines.push('');
  lines.push('## Identity');
  lines.push(`- Gender: ${profile.gender ?? 'unspecified'}`);
  lines.push(`- Age: ${age !== undefined ? `${age} years` : 'unspecified'}`);
  lines.push(
    `- Height: ${profile.heightCm !== undefined ? `${profile.heightCm} cm` : 'unspecified'}`,
  );
  if (profile.ethnicity) lines.push(`- Ethnicity: ${profile.ethnicity}`);
  if (profile.displayName) lines.push(`- Display name: ${profile.displayName}`);

  // ─── Body ────────────────────────────────────────────────────────────
  lines.push('');
  lines.push('## Body');
  lines.push(`- Latest bodyweight: ${recentBw !== undefined ? `${recentBw} kg` : 'unspecified'}`);
  if (todayCheckin) {
    const sorenessAreas = todayCheckin.soreness
      ? (Object.entries(todayCheckin.soreness)
          .filter(([, v]) => v !== undefined)
          .map(([m, v]) => `${MUSCLE_LABELS[m as keyof typeof MUSCLE_LABELS] ?? m}:${v}`)
          .join(', ') || 'none')
      : 'none';
    lines.push(
      `- Today's check-in: sleep ${todayCheckin.sleepHours ?? '—'}h, readiness ${todayCheckin.readiness ?? '—'}/10, recovery ${todayCheckin.recoveryScore ?? '—'}/100, sore: ${sorenessAreas}`,
    );
  }
  if (recent7Checkins.length > 1) {
    const sleepNums = recent7Checkins
      .map((c) => c.sleepHours)
      .filter((n): n is number => typeof n === 'number');
    const avgSleep =
      sleepNums.length > 0
        ? (sleepNums.reduce((a, b) => a + b, 0) / sleepNums.length).toFixed(1)
        : '—';
    const recoveryNums = recent7Checkins
      .map((c) => c.recoveryScore)
      .filter((n): n is number => typeof n === 'number');
    const avgRecovery =
      recoveryNums.length > 0
        ? Math.round(recoveryNums.reduce((a, b) => a + b, 0) / recoveryNums.length)
        : '—';
    lines.push(
      `- Last 7d averages: sleep ${avgSleep}h, recovery ${avgRecovery}/100, check-ins logged ${recent7Checkins.length}`,
    );
  }

  // ─── Training profile ────────────────────────────────────────────────
  lines.push('');
  lines.push('## Training profile');
  lines.push(
    `- Years training: ${profile.trainingYears !== undefined ? profile.trainingYears : 'unspecified'}`,
  );
  if (profile.injuries && profile.injuries.length > 0) {
    lines.push(`- Known injuries / sensitivities: ${profile.injuries.join(', ')}`);
  } else {
    lines.push('- Known injuries / sensitivities: none reported');
  }
  if (profile.notes) {
    lines.push(`- Athlete notes: ${profile.notes}`);
  }
  lines.push(`- Sessions in last 28 days: ${sessions28d}`);

  // ─── Preferences ─────────────────────────────────────────────────────
  lines.push('');
  lines.push('## Preferences');
  lines.push(`- Units: weight in ${weightUnit}, distance in ${distanceUnit}`);
  lines.push(`- Press feedback mode: ${settings.feedbackMode}`);

  // ─── Active program ──────────────────────────────────────────────────
  lines.push('');
  lines.push('## Active program');
  if (activeProgram) {
    lines.push(
      `- ${activeProgram.name} · ${activeProgram.level} · ${activeProgram.daysPerWeek}d/wk · goals: ${activeProgram.goals.join(', ')}`,
    );
    lines.push('- Workout rotation:');
    for (let i = 0; i < activeProgram.workouts.length; i += 1) {
      const w = activeProgram.workouts[i]!;
      const exNames = w.exercises.slice(0, 5).map((pe) => {
        const nm = nameFor(pe.exerciseRef);
        return `${nm} ${pe.sets}×${pe.reps}${pe.loadHint ? ` @ ${pe.loadHint}` : ''}`;
      });
      const extra = w.exercises.length > 5 ? ` (+${w.exercises.length - 5} more)` : '';
      lines.push(`    ${i + 1}. ${w.name} — ${exNames.join('; ')}${extra}`);
    }
    if (nextWorkoutLine) lines.push(`- ${nextWorkoutLine}`);
  } else {
    lines.push('- No active program. The athlete trains ad-hoc or via the workout builder.');
  }

  // ─── Workout draft (if any) ──────────────────────────────────────────
  if (draft && draft.exercises.length > 0) {
    lines.push('');
    lines.push('## In-progress workout draft (in builder, not yet started)');
    const exes = draft.exercises
      .map((dex) => `${nameFor(dex.exerciseRef)} ${dex.sets.length}×${dex.sets[0]?.reps ?? '?'}`)
      .join('; ');
    lines.push(`- ${draft.name}: ${exes}`);
  }

  // ─── Recent sessions ─────────────────────────────────────────────────
  if (history.length > 0) {
    lines.push('');
    lines.push('## Recent sessions (most recent first)');
    const recent = history.slice(0, 8);
    for (const s of recent) {
      const topSets = s.loggedExercises
        .slice(0, 5)
        .map((ex) => {
          const top = topSet(ex);
          if (!top) return `${nameFor(ex.exerciseRef)} (skipped)`;
          return `${nameFor(ex.exerciseRef)} top ${top.reps}×${top.weightKg}kg`;
        })
        .join('; ');
      const more = s.loggedExercises.length > 5 ? ` (+${s.loggedExercises.length - 5} more)` : '';
      const prTag = s.prCount > 0 ? `, ${s.prCount} PR` : '';
      lines.push(
        `- ${ISO_DATE(s.startedAt)} · ${s.workoutName} · ${FMT_DUR(s.durationSeconds)} · ${Math.round(s.totalVolumeKg)}kg vol${prTag}`,
      );
      lines.push(`    ${topSets}${more}`);
    }
  } else {
    lines.push('');
    lines.push('## Recent sessions');
    lines.push('- No sessions logged yet.');
  }

  // ─── Recent PRs ──────────────────────────────────────────────────────
  if (prs.length > 0) {
    lines.push('');
    lines.push('## Recent PRs (top 5 by weight)');
    for (const pr of prs) {
      lines.push(`- ${nameFor(pr.exerciseRef)} ${pr.reps}RM @ ${pr.weightKg} kg`);
    }
  }

  // ─── Cardio ──────────────────────────────────────────────────────────
  if (cardio.length > 0) {
    lines.push('');
    lines.push('## Recent cardio (most recent first)');
    for (const c of cardio.slice(0, 5)) {
      const dist =
        c.distanceMeters !== undefined ? `, ${(c.distanceMeters / 1000).toFixed(2)} km` : '';
      const intervals = c.intervals ? `, ${c.intervals.length} intervals` : '';
      lines.push(
        `- ${ISO_DATE(c.startedAt)} · ${CARDIO_SPORT_LABELS[c.sport]} · ${FMT_DUR(c.durationSeconds)}${dist}${intervals}`,
      );
    }
  }

  // ─── Saved programs ──────────────────────────────────────────────────
  if (savedPrograms.length > 0) {
    lines.push('');
    lines.push('## Saved programs (on device)');
    for (const p of savedPrograms.slice(0, 10)) {
      const activeFlag = p.id === activeProgramId ? ' [active]' : '';
      lines.push(`- ${p.name} · ${p.daysPerWeek}d/wk · ${p.level}${activeFlag}`);
    }
  }

  // ─── Custom exercises ────────────────────────────────────────────────
  if (customExercises.length > 0) {
    lines.push('');
    lines.push('## Custom exercises (user-added)');
    for (const e of customExercises.slice(0, 10)) {
      const muscles = e.primaryMuscles.map((m) => MUSCLE_LABELS[m] ?? m).join('/') || '—';
      lines.push(`- ${e.name} · ${muscles}`);
    }
    if (customExercises.length > 10) {
      lines.push(`- (+${customExercises.length - 10} more)`);
    }
  }

  // ─── Achievements ────────────────────────────────────────────────────
  const unlockedIds = Object.keys(achievements);
  if (unlockedIds.length > 0) {
    const titles = ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id)).map((a) => a.title);
    if (titles.length > 0) {
      lines.push('');
      lines.push('## Achievements unlocked');
      lines.push(`- ${titles.join(', ')}`);
    }
  }

  return lines.join('\n');
}
