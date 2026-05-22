import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ProgramWorkout } from '@/lib/types';

/**
 * Workout-builder store.
 *
 * Holds the user's draft workout (the one currently being assembled in the
 * Plan tab). Phase 1.4 ships a single-draft model — call `startNew()` to
 * reset and begin again. Phase 4 will introduce multiple saved workouts
 * (Programs collection in Firestore).
 *
 * Persisted to AsyncStorage so the draft survives app restarts.
 */

export type DraftSet = {
  reps: number;
  /** Stored in kg regardless of display unit; convert at the UI layer. */
  weightKg: number;
  rpe?: number;
};

export type DraftExercise = {
  /** Refers to `exercises_global.id` (the slug). */
  exerciseRef: string;
  sets: DraftSet[];
  notes?: string;
};

export type DraftWorkout = {
  id: string;
  name: string;
  exercises: DraftExercise[];
  /** Optional rest time between sets (seconds). Default 90. */
  defaultRestSeconds: number;
  createdAt: number;
  updatedAt: number;
  /** When the draft was materialized from a program workout, these record
   *  the source so the builder can skip re-loading on re-mounts of the
   *  same route (e.g. user navigates back and forth). Undefined for
   *  fully custom drafts. */
  sourceProgramId?: string;
  sourceWorkoutId?: string;
};

export type WorkoutState = {
  draft: DraftWorkout | null;

  startNew: (name?: string) => void;
  /**
   * Materialize the draft from a program workout. Each ProgramExercise's
   * (sets, reps) pair expands to N DraftSets with the program's rep target
   * and `weightKg: 0` (user enters load during the session). The program's
   * `loadHint` and exercise notes are folded into DraftExercise.notes so
   * the user sees them during the session.
   *
   * Source program/workout IDs are recorded on the draft so re-navigations
   * (e.g. close then re-open) don't blow away in-flight user edits.
   */
  loadFromProgramWorkout: (
    workout: ProgramWorkout,
    programId: string,
    programName: string,
  ) => void;
  clear: () => void;
  rename: (name: string) => void;

  addExercise: (exerciseRef: string) => void;
  removeExercise: (index: number) => void;
  moveExercise: (fromIndex: number, toIndex: number) => void;

  addSet: (exerciseIndex: number) => void;
  removeSet: (exerciseIndex: number, setIndex: number) => void;
  updateSet: (
    exerciseIndex: number,
    setIndex: number,
    patch: Partial<DraftSet>,
  ) => void;

  /** Resize the exercise's set list to `count`. Extra sets are dropped from
   *  the tail; new sets clone the previous set's reps/weight so the user
   *  doesn't have to retype. Count clamps to [1, 20]. */
  setExerciseSetsCount: (exerciseIndex: number, count: number) => void;
  /** Apply the same rep target to every set in the exercise. Reps clamp to [1, 50]. */
  setExerciseUniformReps: (exerciseIndex: number, reps: number) => void;

  setRest: (seconds: number) => void;
};

const defaultSets = (): DraftSet[] => [
  { reps: 8, weightKg: 0 },
  { reps: 8, weightKg: 0 },
  { reps: 8, weightKg: 0 },
];

export const useWorkoutBuilder = create<WorkoutState>()(
  persist(
    (set) => ({
      draft: null,

      startNew: (name) => {
        const now = Date.now();
        set({
          draft: {
            id: `draft-${now}`,
            name: name ?? 'New workout',
            exercises: [],
            defaultRestSeconds: 90,
            createdAt: now,
            updatedAt: now,
          },
        });
      },

      loadFromProgramWorkout: (workout, programId, programName) => {
        const now = Date.now();
        set({
          draft: {
            id: `draft-${now}`,
            name: `${workout.name} · ${programName}`,
            exercises: workout.exercises.map((pe) => ({
              exerciseRef: pe.exerciseRef,
              // Expand (sets: N, reps: R) into N draft sets at R reps and
              // weight 0 (the user enters load during the session).
              sets: Array.from({ length: Math.max(1, pe.sets) }, () => ({
                reps: pe.reps,
                weightKg: 0,
              })),
              // Carry loadHint + program notes into the draft so the user
              // sees them mid-workout (the session shows DraftExercise.notes).
              notes: pe.loadHint
                ? `Load: ${pe.loadHint}${pe.notes ? ` · ${pe.notes}` : ''}`
                : pe.notes,
            })),
            defaultRestSeconds: 90,
            createdAt: now,
            updatedAt: now,
            sourceProgramId: programId,
            sourceWorkoutId: workout.id,
          },
        });
      },

      clear: () => set({ draft: null }),

      rename: (name) =>
        set((s) =>
          s.draft ? { draft: { ...s.draft, name, updatedAt: Date.now() } } : s,
        ),

      addExercise: (exerciseRef) =>
        set((s) => {
          if (!s.draft) return s;
          // Avoid duplicates: if already present, bump it to top instead.
          const exists = s.draft.exercises.find(
            (e) => e.exerciseRef === exerciseRef,
          );
          if (exists) return s;
          return {
            draft: {
              ...s.draft,
              exercises: [
                ...s.draft.exercises,
                { exerciseRef, sets: defaultSets() },
              ],
              updatedAt: Date.now(),
            },
          };
        }),

      removeExercise: (index) =>
        set((s) => {
          if (!s.draft) return s;
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.filter((_, i) => i !== index),
              updatedAt: Date.now(),
            },
          };
        }),

      moveExercise: (fromIndex, toIndex) =>
        set((s) => {
          if (!s.draft) return s;
          const arr = [...s.draft.exercises];
          const [moved] = arr.splice(fromIndex, 1);
          if (!moved) return s;
          arr.splice(toIndex, 0, moved);
          return {
            draft: { ...s.draft, exercises: arr, updatedAt: Date.now() },
          };
        }),

      addSet: (exerciseIndex) =>
        set((s) => {
          if (!s.draft) return s;
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e, i) => {
                if (i !== exerciseIndex) return e;
                const last = e.sets[e.sets.length - 1];
                const nextSet: DraftSet = last
                  ? { reps: last.reps, weightKg: last.weightKg }
                  : { reps: 8, weightKg: 0 };
                return { ...e, sets: [...e.sets, nextSet] };
              }),
              updatedAt: Date.now(),
            },
          };
        }),

      removeSet: (exerciseIndex, setIndex) =>
        set((s) => {
          if (!s.draft) return s;
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e, i) => {
                if (i !== exerciseIndex) return e;
                if (e.sets.length <= 1) return e; // never empty
                return { ...e, sets: e.sets.filter((_, si) => si !== setIndex) };
              }),
              updatedAt: Date.now(),
            },
          };
        }),

      updateSet: (exerciseIndex, setIndex, patch) =>
        set((s) => {
          if (!s.draft) return s;
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e, i) => {
                if (i !== exerciseIndex) return e;
                return {
                  ...e,
                  sets: e.sets.map((set, si) =>
                    si === setIndex ? { ...set, ...patch } : set,
                  ),
                };
              }),
              updatedAt: Date.now(),
            },
          };
        }),

      setExerciseSetsCount: (exerciseIndex, count) =>
        set((s) => {
          if (!s.draft) return s;
          // 10 sets per exercise is already on the heavy end of any sane
          // hypertrophy / strength plan. Keep min at 1 so the lifter can
          // dial back to a working-singles structure.
          const target = Math.max(1, Math.min(10, Math.round(count)));
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e, i) => {
                if (i !== exerciseIndex) return e;
                if (e.sets.length === target) return e;
                if (e.sets.length > target) {
                  return { ...e, sets: e.sets.slice(0, target) };
                }
                const template = e.sets[e.sets.length - 1] ?? { reps: 8, weightKg: 0 };
                const added = Array.from(
                  { length: target - e.sets.length },
                  () => ({ reps: template.reps, weightKg: template.weightKg }),
                );
                return { ...e, sets: [...e.sets, ...added] };
              }),
              updatedAt: Date.now(),
            },
          };
        }),

      setExerciseUniformReps: (exerciseIndex, reps) =>
        set((s) => {
          if (!s.draft) return s;
          // 30 reps is the upper edge of strength / hypertrophy work; past
          // that it's conditioning and belongs in cardio sessions.
          const r = Math.max(1, Math.min(30, Math.round(reps)));
          return {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e, i) => {
                if (i !== exerciseIndex) return e;
                return { ...e, sets: e.sets.map((set) => ({ ...set, reps: r })) };
              }),
              updatedAt: Date.now(),
            },
          };
        }),

      setRest: (seconds) =>
        set((s) =>
          s.draft
            ? {
                draft: {
                  ...s.draft,
                  defaultRestSeconds: seconds,
                  updatedAt: Date.now(),
                },
              }
            : s,
        ),
    }),
    {
      name: 'anvil.workoutDraft',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
