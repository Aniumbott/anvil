import type { CompletedSession, LoggedSet } from '@/lib/store/session';

/**
 * Per-exercise analytics derived from session history. All computations are
 * local + synchronous — call from the dashboard screen with the relevant
 * `exerciseRef` and `history` slice.
 */

export type ExerciseSetEntry = {
  sessionId: string;
  sessionDate: number;
  set: LoggedSet;
};

/** Flatten every logged set across history that matches the exercise. */
export function allSetsForExercise(
  history: CompletedSession[],
  exerciseRef: string,
): ExerciseSetEntry[] {
  const out: ExerciseSetEntry[] = [];
  for (const s of history) {
    for (const ex of s.loggedExercises) {
      if (ex.exerciseRef !== exerciseRef) continue;
      for (const set of ex.sets) {
        out.push({ sessionId: s.id, sessionDate: s.completedAt, set });
      }
    }
  }
  return out;
}

/** Top set per session (for the line chart). */
export function topSetPerSession(
  history: CompletedSession[],
  exerciseRef: string,
): Array<{ sessionDate: number; set: LoggedSet }> {
  const out: Array<{ sessionDate: number; set: LoggedSet }> = [];
  for (const s of history) {
    const ex = s.loggedExercises.find((e) => e.exerciseRef === exerciseRef);
    if (!ex) continue;
    const top = [...ex.sets].sort((a, b) => {
      const ae = estimated1RM(a);
      const be = estimated1RM(b);
      return be - ae;
    })[0];
    if (top) out.push({ sessionDate: s.completedAt, set: top });
  }
  return out.sort((a, b) => a.sessionDate - b.sessionDate);
}

/**
 * Epley 1RM estimate. Reliable for 2-10 reps; degrades outside that range.
 * Bodyweight sets (weightKg === 0) return 0.
 */
export function estimated1RM(set: LoggedSet): number {
  if (set.weightKg === 0 || set.reps === 0) return 0;
  return Math.round(set.weightKg * (1 + set.reps / 30) * 10) / 10;
}

/** Best estimated 1RM across history. */
export function bestEstimated1RM(
  history: CompletedSession[],
  exerciseRef: string,
): { value: number; achievedAt: number; set: LoggedSet } | undefined {
  let best: { value: number; achievedAt: number; set: LoggedSet } | undefined;
  for (const entry of allSetsForExercise(history, exerciseRef)) {
    const v = estimated1RM(entry.set);
    if (v <= 0) continue;
    if (!best || v > best.value) {
      best = { value: v, achievedAt: entry.sessionDate, set: entry.set };
    }
  }
  return best;
}

/** PR for each rep bucket [1, 3, 5, 8, 12]. */
export function prByRepBucket(
  history: CompletedSession[],
  exerciseRef: string,
): Array<{ reps: number; weightKg: number; achievedAt: number }> {
  const buckets = [1, 3, 5, 8, 12];
  const result: Array<{ reps: number; weightKg: number; achievedAt: number }> = [];
  const entries = allSetsForExercise(history, exerciseRef);
  for (const reps of buckets) {
    let best: { reps: number; weightKg: number; achievedAt: number } | undefined;
    for (const e of entries) {
      if (e.set.reps !== reps) continue;
      if (!best || e.set.weightKg > best.weightKg) {
        best = { reps, weightKg: e.set.weightKg, achievedAt: e.sessionDate };
      }
    }
    if (best) result.push(best);
  }
  return result;
}

/**
 * Weekly sets per muscle group from the last 7 days of history. Counts each
 * logged set once toward EVERY primary muscle of its exercise. Secondary
 * muscles are weighted at 0.5 (RP convention for direct vs indirect work).
 */
export type WeeklyMuscleSets = Record<string, number>;

export function weeklyMuscleSets(
  history: CompletedSession[],
  primaryByExercise: Record<string, string[]>,
  secondaryByExercise: Record<string, string[]>,
): WeeklyMuscleSets {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const totals: WeeklyMuscleSets = {};
  for (const s of history) {
    if (s.completedAt < weekAgo) continue;
    for (const ex of s.loggedExercises) {
      const setsCount = ex.sets.length;
      if (setsCount === 0) continue;
      for (const m of primaryByExercise[ex.exerciseRef] ?? []) {
        totals[m] = (totals[m] ?? 0) + setsCount;
      }
      for (const m of secondaryByExercise[ex.exerciseRef] ?? []) {
        totals[m] = (totals[m] ?? 0) + setsCount * 0.5;
      }
    }
  }
  for (const k of Object.keys(totals)) {
    totals[k] = Math.round((totals[k] ?? 0) * 2) / 2;
  }
  return totals;
}

/**
 * Returns per-muscle weekly set counts over the last `weeks` rolling
 * 7-day windows, ordered from oldest → newest. Useful for trend / deload
 * detection.
 */
export function weeklyMuscleSetsHistory(
  history: CompletedSession[],
  primaryByExercise: Record<string, string[]>,
  secondaryByExercise: Record<string, string[]>,
  weeks: number,
): WeeklyMuscleSets[] {
  const now = Date.now();
  const out: WeeklyMuscleSets[] = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const end = now - i * 7 * 24 * 60 * 60 * 1000;
    const start = end - 7 * 24 * 60 * 60 * 1000;
    const totals: WeeklyMuscleSets = {};
    for (const s of history) {
      if (s.completedAt < start || s.completedAt >= end) continue;
      for (const ex of s.loggedExercises) {
        const setsCount = ex.sets.length;
        if (setsCount === 0) continue;
        for (const m of primaryByExercise[ex.exerciseRef] ?? []) {
          totals[m] = (totals[m] ?? 0) + setsCount;
        }
        for (const m of secondaryByExercise[ex.exerciseRef] ?? []) {
          totals[m] = (totals[m] ?? 0) + setsCount * 0.5;
        }
      }
    }
    for (const k of Object.keys(totals)) {
      totals[k] = Math.round((totals[k] ?? 0) * 2) / 2;
    }
    out.push(totals);
  }
  return out;
}
