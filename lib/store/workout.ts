import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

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
};

export type WorkoutState = {
  draft: DraftWorkout | null;

  startNew: (name?: string) => void;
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
