import type { Exercise, Equipment, MuscleGroup } from '@/lib/types';
import { EQUIPMENT_CATEGORY, type EquipmentCategory } from '@/lib/types';
import { getAllExercises } from '@/lib/repo/library';

/**
 * Query layer over the active exercise dataset.
 *
 * The underlying source — bundled JSON for offline use, Firestore overlay
 * when synced — is resolved by `getAllExercises()` in `lib/repo/library.ts`.
 * Every call here pulls a fresh reference, so as soon as a sync completes,
 * subsequent queries return the new data.
 */

export function getExercise(id: string): Exercise | undefined {
  return getAllExercises().find((e) => e.id === id);
}

export function allExercises(): readonly Exercise[] {
  return getAllExercises();
}

export type ExerciseFilter = {
  /** Free-text search across name + aliases (case-insensitive). */
  q?: string;
  /** Restrict to exercises that use one of these equipment items. */
  equipment?: Equipment | 'any';
  /** Restrict to exercises that train one of these muscle groups (primary OR secondary). */
  muscle?: MuscleGroup;
  /** Limit returned results (default 200). */
  limit?: number;
};

export function searchExercises(filter: ExerciseFilter = {}): Exercise[] {
  const q = filter.q?.trim().toLowerCase();
  const equip = filter.equipment === 'any' ? undefined : filter.equipment;
  const limit = filter.limit ?? 200;
  const source = getAllExercises();

  const out: Exercise[] = [];
  for (const ex of source) {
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

/** Distinct equipment slugs that have at least one exercise. */
export function availableEquipment(): Equipment[] {
  const set = new Set<Equipment>();
  getAllExercises().forEach((ex) => ex.equipment.forEach((eq) => set.add(eq)));
  return Array.from(set);
}

/** Count of exercises per equipment slug. Used by the equipment library grid. */
export function exerciseCountByEquipment(): Record<Equipment, number> {
  const counts = {} as Record<Equipment, number>;
  for (const ex of getAllExercises()) {
    for (const eq of ex.equipment) {
      counts[eq] = (counts[eq] ?? 0) + 1;
    }
  }
  return counts;
}

/**
 * Aggregate the muscle groups trained by all exercises that use a given
 * equipment slug. A muscle that appears as primary in any exercise wins over
 * a secondary classification elsewhere — this is how the equipment detail
 * page colours its body-highlighter.
 */
export function musclesByEquipment(eq: Equipment): {
  primary: MuscleGroup[];
  secondary: MuscleGroup[];
} {
  const primary = new Set<MuscleGroup>();
  const secondary = new Set<MuscleGroup>();
  for (const ex of getAllExercises()) {
    if (!ex.equipment.includes(eq)) continue;
    for (const m of ex.primaryMuscles) primary.add(m);
    for (const m of ex.secondaryMuscles) secondary.add(m);
  }
  // De-dup: any primary takes priority over the same secondary slug.
  for (const m of primary) secondary.delete(m);
  return {
    primary: Array.from(primary),
    secondary: Array.from(secondary),
  };
}

/**
 * Group ALL equipment slugs by category — including ones with zero bundled
 * exercises. The detail page is still valuable for equipment without
 * exercises (specs, body map, setup cues, safety notes), and users expect
 * to see every piece of equipment Anvil knows about.
 *
 * (Previously this only included equipment with `count > 0`, which silently
 * hid ~16 of the 34 equipment types — exposed by user-visible "library only
 * shows 18 equipments" bug.)
 */
export function equipmentGroupedByCategory(): Record<EquipmentCategory, Equipment[]> {
  const counts = exerciseCountByEquipment();
  const groups: Record<EquipmentCategory, Equipment[]> = {
    'free-weight': [],
    machine: [],
    cable: [],
    bodyweight: [],
  };
  for (const eq of Object.keys(EQUIPMENT_CATEGORY) as Equipment[]) {
    const cat = EQUIPMENT_CATEGORY[eq];
    if (cat) groups[cat].push(eq);
  }
  // Sort each group by exercise count desc, then alphabetically. Equipment
  // with 0 exercises sort to the end of their category but stay visible.
  for (const cat of Object.keys(groups) as EquipmentCategory[]) {
    groups[cat].sort((a, b) => {
      const dc = (counts[b] ?? 0) - (counts[a] ?? 0);
      if (dc !== 0) return dc;
      return a.localeCompare(b);
    });
  }
  return groups;
}
