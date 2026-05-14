import type { CompletedSession, LoggedSet } from '@/lib/store/session';
import type { MuscleGroup } from '@/lib/types';
import { getExercise } from '@/lib/exerciseDb';

/** Rep buckets we treat as canonical PR ranges. */
export const PR_REP_BUCKETS = [1, 3, 5, 8, 12] as const;

export type PrRecord = {
  exerciseRef: string;
  reps: number;
  weightKg: number;
  achievedAt: number;
  sessionId: string;
};

/** All PRs across history, one per (exerciseRef × bucket). */
export function derivePrs(history: CompletedSession[]): PrRecord[] {
  const map = new Map<string, PrRecord>();
  for (const sess of history) {
    for (const ex of sess.loggedExercises) {
      for (const s of ex.sets) {
        if (!PR_REP_BUCKETS.includes(s.reps as (typeof PR_REP_BUCKETS)[number])) continue;
        const key = `${ex.exerciseRef}__${s.reps}`;
        const existing = map.get(key);
        if (!existing || s.weightKg > existing.weightKg) {
          map.set(key, {
            exerciseRef: ex.exerciseRef,
            reps: s.reps,
            weightKg: s.weightKg,
            achievedAt: s.loggedAt,
            sessionId: sess.id,
          });
        }
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.achievedAt - a.achievedAt);
}

export type DailyVolume = { date: string; volumeKg: number };

/**
 * Convert history to an ISO-date → total-volume map for heatmap rendering.
 */
export function dailyVolumeMap(history: CompletedSession[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of history) {
    const date = new Date(s.completedAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    out[key] = (out[key] ?? 0) + s.totalVolumeKg;
  }
  return out;
}

/**
 * Weekly volume (kg) for the trailing N weeks.
 * Each entry is { weekStartDate, volumeKg } sorted oldest first.
 */
export function weeklyVolume(history: CompletedSession[], weeks: number): Array<{ weekLabel: string; volumeKg: number; isoStart: string }> {
  const now = new Date();
  const out: Array<{ weekLabel: string; volumeKg: number; isoStart: string }> = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(now);
    start.setDate(now.getDate() - i * 7);
    // Normalize to Monday
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    const volumeKg = history
      .filter((s) => s.completedAt >= start.getTime() && s.completedAt < end.getTime())
      .reduce((sum, s) => sum + s.totalVolumeKg, 0);
    const weekLabel = `${start.getMonth() + 1}/${start.getDate()}`;
    out.push({
      weekLabel,
      volumeKg: Math.round(volumeKg),
      isoStart: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`,
    });
  }
  return out;
}

export type MuscleVolume = { muscle: MuscleGroup; volumeKg: number };

/**
 * Volume per primary muscle group across the supplied sessions.
 * Sets contribute their full reps×weight to each PRIMARY muscle of their
 * exercise. Secondary muscles are ignored to avoid double counting.
 */
export function volumeByMuscle(history: CompletedSession[]): MuscleVolume[] {
  const map = new Map<MuscleGroup, number>();
  for (const sess of history) {
    for (const ex of sess.loggedExercises) {
      const def = getExercise(ex.exerciseRef);
      if (!def) continue;
      const setsVolume = ex.sets.reduce((s, x) => s + x.reps * x.weightKg, 0);
      for (const m of def.primaryMuscles) {
        map.set(m, (map.get(m) ?? 0) + setsVolume);
      }
    }
  }
  return Array.from(map.entries())
    .map(([muscle, volumeKg]) => ({ muscle, volumeKg: Math.round(volumeKg) }))
    .sort((a, b) => b.volumeKg - a.volumeKg);
}

/**
 * Per-exercise top-set timeline for charts.
 * For each session that contains the exercise, returns the heaviest set.
 */
export function exerciseProgression(
  history: CompletedSession[],
  exerciseRef: string,
): Array<{ at: number; set: LoggedSet }> {
  const out: Array<{ at: number; set: LoggedSet }> = [];
  for (const sess of history) {
    const ex = sess.loggedExercises.find((e) => e.exerciseRef === exerciseRef);
    if (!ex) continue;
    const top = [...ex.sets].sort(
      (a, b) => b.weightKg - a.weightKg || b.reps - a.reps,
    )[0];
    if (top) out.push({ at: sess.completedAt, set: top });
  }
  return out.sort((a, b) => a.at - b.at);
}
