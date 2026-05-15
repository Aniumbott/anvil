import { EXERCISES } from '@/data/exercises';
import { BULK_EXERCISES } from '@/data/exercises-bulk';
import type { Exercise, Equipment, MuscleGroup } from '@/lib/types';

/**
 * Query layer over the union of:
 *   - the 30 hand-curated exercises in data/exercises.ts (preferred when ids collide)
 *   - the 796 bulk-seeded exercises in data/exercises-bulk.ts (from
 *     yuhonas/free-exercise-db, Public Domain)
 *
 * Phase 4 (Firestore) will swap the source for cloud-synced docs without
 * changing the public API.
 */

const ALL: Exercise[] = (() => {
  const seen = new Set<string>();
  const out: Exercise[] = [];
  // Curated first — they own their ids if there's a collision.
  for (const e of EXERCISES) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  for (const e of BULK_EXERCISES) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
})();

export function getExercise(id: string): Exercise | undefined {
  return ALL.find((e) => e.id === id);
}

export function allExercises(): readonly Exercise[] {
  return ALL;
}

export type ExerciseFilter = {
  /** Free-text search across name + aliases (case-insensitive). */
  q?: string;
  /** Restrict to exercises that use one of these equipment items. */
  equipment?: Equipment | 'any';
  /** Restrict to exercises that train one of these muscle groups (primary OR secondary). */
  muscle?: MuscleGroup;
  /** Limit returned results (default 200 — keeps the list scrollable on first load). */
  limit?: number;
};

export function searchExercises(filter: ExerciseFilter = {}): Exercise[] {
  const q = filter.q?.trim().toLowerCase();
  const equip = filter.equipment === 'any' ? undefined : filter.equipment;
  const limit = filter.limit ?? 200;

  const out: Exercise[] = [];
  for (const ex of ALL) {
    if (q) {
      const haystack = [ex.name, ...ex.aliases].join(' ').toLowerCase();
      if (!haystack.includes(q)) continue;
    }
    if (equip) {
      if (!ex.equipment.includes(equip)) continue;
    }
    if (filter.muscle) {
      const all = [...ex.primaryMuscles, ...ex.secondaryMuscles];
      if (!all.includes(filter.muscle)) continue;
    }
    out.push(ex);
    if (out.length >= limit) break;
  }
  return out;
}

/** Distinct equipment slugs that appear in the library. */
export function availableEquipment(): Equipment[] {
  const set = new Set<Equipment>();
  ALL.forEach((ex) => ex.equipment.forEach((eq) => set.add(eq)));
  return Array.from(set);
}
