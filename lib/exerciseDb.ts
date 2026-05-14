import { EXERCISES } from '@/data/exercises';
import type { Exercise, Equipment, MuscleGroup } from '@/lib/types';

/**
 * Query helpers over the seeded exercise library.
 *
 * Phase 1 uses the bundled JS array directly. Phase 4 swaps the source for
 * Firestore (per DATA_MODEL.md §6) without changing the public API of these
 * functions, so callers don't need to know.
 */

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id);
}

export function allExercises(): readonly Exercise[] {
  return EXERCISES;
}

export type ExerciseFilter = {
  /** Free-text search across name + aliases (case-insensitive). */
  q?: string;
  /** Restrict to exercises that use one of these equipment items. */
  equipment?: Equipment | 'any';
  /** Restrict to exercises that train one of these muscle groups (primary OR secondary). */
  muscle?: MuscleGroup;
};

export function searchExercises(filter: ExerciseFilter = {}): Exercise[] {
  const q = filter.q?.trim().toLowerCase();
  const equip = filter.equipment === 'any' ? undefined : filter.equipment;

  return EXERCISES.filter((ex) => {
    if (q) {
      const haystack = [ex.name, ...ex.aliases].join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (equip) {
      if (!ex.equipment.includes(equip)) return false;
    }
    if (filter.muscle) {
      const all = [...ex.primaryMuscles, ...ex.secondaryMuscles];
      if (!all.includes(filter.muscle)) return false;
    }
    return true;
  });
}

/** Distinct equipment slugs that appear in the seeded library. */
export function availableEquipment(): Equipment[] {
  const set = new Set<Equipment>();
  EXERCISES.forEach((ex) => ex.equipment.forEach((eq) => set.add(eq)));
  return Array.from(set);
}
