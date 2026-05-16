import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DraftWorkout, DraftExercise, DraftSet } from './workout';

/**
 * Anvil's session state.
 *
 * Two parallel concerns live in this store:
 *
 *   active   The session currently being executed. Persists across app
 *            restarts so users can leave the gym mid-workout and resume.
 *            Holds the snapshot of the workout taken at session start
 *            (so editing the draft mid-session doesn't mutate history),
 *            the cursor (current exercise + set), the logged sets so far,
 *            and the rest-timer endpoint.
 *
 *   history  All completed sessions, ordered by completedAt desc.
 *            PR detection reads from this list.
 *
 * Phase 4 will dual-write to Firestore. For now AsyncStorage is the only
 * persistence layer — sufficient for a single-user, single-device dogfood.
 */

export type LoggedSet = {
  reps: number;
  weightKg: number;
  rpe?: number;
  isPr?: boolean;
  loggedAt: number;
};

export type LoggedExercise = {
  exerciseRef: string;
  /** Snapshot of the planned sets at session start (for guidance). */
  plannedSets: DraftSet[];
  /** What the user actually logged. May be shorter (skipped) or longer (added) than plannedSets. */
  sets: LoggedSet[];
  /** True when the user has explicitly finished this exercise (either logged all planned sets or tapped Next). */
  completed: boolean;
};

export type ActiveSession = {
  id: string;
  workoutName: string;
  startedAt: number;
  plannedExercises: DraftExercise[];
  loggedExercises: LoggedExercise[];
  /** Cursor — index into plannedExercises. */
  currentExerciseIndex: number;
  /** Cursor — index into the current exercise's sets (zero-based). */
  currentSetIndex: number;
  /** Default rest seconds between sets (carried from the draft). */
  defaultRestSeconds: number;
  /** Unix ms when current rest ends. null = not resting. */
  restEndsAt: number | null;
};

export type CompletedSession = {
  id: string;
  workoutName: string;
  startedAt: number;
  completedAt: number;
  durationSeconds: number;
  loggedExercises: LoggedExercise[];
  /** Total volume in kg = sum(reps × weightKg) across all logged sets. */
  totalVolumeKg: number;
  prCount: number;
};

export type SessionState = {
  active: ActiveSession | null;
  history: CompletedSession[];
  /** Flips true after AsyncStorage rehydrates. Gate hydration-sensitive
   *  side-effects (e.g. AI context) on this — empty defaults before
   *  rehydration would otherwise be silently fed to Gemini. */
  _hasHydrated: boolean;

  // Lifecycle
  start: (draft: DraftWorkout) => void;
  abandon: () => void;
  complete: () => void;

  // Logging
  /** Log the current planned set with these values. Auto-advances the cursor and starts the rest timer. Returns true if this is a new PR for (exercise, reps). */
  logSet: (params: { weightKg: number; reps: number; rpe?: number }) => boolean;
  /** Skip the current set (no record written) and advance. */
  skipSet: () => void;

  // Navigation
  goToExercise: (exerciseIndex: number) => void;
  goToSet: (exerciseIndex: number, setIndex: number) => void;

  /** Swap the current exercise's exerciseRef. Preserves the planned set scheme. */
  swapCurrentExercise: (newExerciseRef: string) => void;

  // Rest timer
  startRest: (seconds?: number) => void;
  stopRest: () => void;

  // Derived queries (called inside components; safe to call outside React via getState)
  getBestSet: (exerciseRef: string, reps: number) => LoggedSet | undefined;
  isExerciseComplete: (exerciseIndex: number) => boolean;
  isSessionComplete: () => boolean;
};

const emptyHistory: CompletedSession[] = [];

/** Computes the highest-weight prior LoggedSet for (exerciseRef, reps) across history. */
function bestSetFromHistory(
  history: CompletedSession[],
  exerciseRef: string,
  reps: number,
): LoggedSet | undefined {
  let best: LoggedSet | undefined;
  for (const sess of history) {
    for (const ex of sess.loggedExercises) {
      if (ex.exerciseRef !== exerciseRef) continue;
      for (const s of ex.sets) {
        if (s.reps !== reps) continue;
        if (!best || s.weightKg > best.weightKg) best = s;
      }
    }
  }
  return best;
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      active: null,
      history: emptyHistory,
      _hasHydrated: false,

      start: (draft) => {
        const now = Date.now();
        set({
          active: {
            id: `session-${now}`,
            workoutName: draft.name,
            startedAt: now,
            plannedExercises: draft.exercises,
            loggedExercises: draft.exercises.map((ex) => ({
              exerciseRef: ex.exerciseRef,
              plannedSets: ex.sets,
              sets: [],
              completed: false,
            })),
            currentExerciseIndex: 0,
            currentSetIndex: 0,
            defaultRestSeconds: draft.defaultRestSeconds,
            restEndsAt: null,
          },
        });
      },

      abandon: () => set({ active: null }),

      complete: () => {
        const a = get().active;
        if (!a) return;
        const completedAt = Date.now();
        const totalVolumeKg = a.loggedExercises.reduce(
          (sum, ex) =>
            sum +
            ex.sets.reduce((s, set) => s + set.reps * set.weightKg, 0),
          0,
        );
        const prCount = a.loggedExercises.reduce(
          (n, ex) => n + ex.sets.filter((s) => s.isPr).length,
          0,
        );
        const completed: CompletedSession = {
          id: a.id,
          workoutName: a.workoutName,
          startedAt: a.startedAt,
          completedAt,
          durationSeconds: Math.round((completedAt - a.startedAt) / 1000),
          loggedExercises: a.loggedExercises,
          totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
          prCount,
        };
        set((s) => ({
          active: null,
          history: [completed, ...s.history],
        }));
      },

      logSet: ({ weightKg, reps, rpe }) => {
        const state = get();
        const a = state.active;
        if (!a) return false;

        const exIdx = a.currentExerciseIndex;
        const ex = a.loggedExercises[exIdx];
        if (!ex) return false;

        const best = bestSetFromHistory(state.history, ex.exerciseRef, reps);
        const isPr = !best || weightKg > best.weightKg;

        const newSet: LoggedSet = {
          reps,
          weightKg,
          rpe,
          isPr,
          loggedAt: Date.now(),
        };

        // Append to the current exercise's logged sets.
        const updatedExercises = a.loggedExercises.map((e, i) =>
          i === exIdx ? { ...e, sets: [...e.sets, newSet] } : e,
        );

        // Determine cursor advance.
        const plannedLen = a.plannedExercises[exIdx]?.sets.length ?? 0;
        const newSetCount = (updatedExercises[exIdx]?.sets.length ?? 0);
        const reachedPlannedEnd = newSetCount >= plannedLen;

        let nextExerciseIndex = a.currentExerciseIndex;
        let nextSetIndex = a.currentSetIndex + 1;
        let restEndsAt: number | null = Date.now() + a.defaultRestSeconds * 1000;

        if (reachedPlannedEnd) {
          // Mark exercise complete and advance to next exercise. No rest if it
          // was the last exercise overall.
          updatedExercises[exIdx] = { ...updatedExercises[exIdx]!, completed: true };
          if (nextExerciseIndex + 1 < a.plannedExercises.length) {
            nextExerciseIndex = nextExerciseIndex + 1;
            nextSetIndex = 0;
          } else {
            // All done — don't move cursor further; UI shows Complete CTA.
            restEndsAt = null;
          }
        }

        set({
          active: {
            ...a,
            loggedExercises: updatedExercises,
            currentExerciseIndex: nextExerciseIndex,
            currentSetIndex: nextSetIndex,
            restEndsAt,
          },
        });

        return isPr;
      },

      skipSet: () => {
        const a = get().active;
        if (!a) return;
        const plannedLen = a.plannedExercises[a.currentExerciseIndex]?.sets.length ?? 0;
        const nextSetIndex = a.currentSetIndex + 1;
        if (nextSetIndex >= plannedLen) {
          // Mark current complete and advance to next exercise.
          const updated = a.loggedExercises.map((e, i) =>
            i === a.currentExerciseIndex ? { ...e, completed: true } : e,
          );
          if (a.currentExerciseIndex + 1 < a.plannedExercises.length) {
            set({
              active: {
                ...a,
                loggedExercises: updated,
                currentExerciseIndex: a.currentExerciseIndex + 1,
                currentSetIndex: 0,
                restEndsAt: null,
              },
            });
          } else {
            set({
              active: {
                ...a,
                loggedExercises: updated,
                restEndsAt: null,
              },
            });
          }
        } else {
          set({ active: { ...a, currentSetIndex: nextSetIndex } });
        }
      },

      goToExercise: (i) => {
        const a = get().active;
        if (!a) return;
        if (i < 0 || i >= a.plannedExercises.length) return;
        set({ active: { ...a, currentExerciseIndex: i, currentSetIndex: 0 } });
      },

      goToSet: (exerciseIndex, setIndex) => {
        const a = get().active;
        if (!a) return;
        if (exerciseIndex < 0 || exerciseIndex >= a.plannedExercises.length) return;
        const max = a.plannedExercises[exerciseIndex]?.sets.length ?? 0;
        if (setIndex < 0 || setIndex >= max) return;
        set({
          active: {
            ...a,
            currentExerciseIndex: exerciseIndex,
            currentSetIndex: setIndex,
          },
        });
      },

      swapCurrentExercise: (newExerciseRef) => {
        const a = get().active;
        if (!a) return;
        const idx = a.currentExerciseIndex;
        const planned = a.plannedExercises[idx];
        const logged = a.loggedExercises[idx];
        if (!planned || !logged) return;
        if (planned.exerciseRef === newExerciseRef) return;
        // Replace the exerciseRef on both the plan and the logged exercise.
        // Set scheme is preserved. Sets logged before the swap stay attributed
        // to the original exercise — we don't merge or rewrite history.
        const updatedPlanned = a.plannedExercises.map((p, i) =>
          i === idx ? { ...p, exerciseRef: newExerciseRef } : p,
        );
        const updatedLogged = a.loggedExercises.map((e, i) =>
          i === idx
            ? { ...e, exerciseRef: newExerciseRef, sets: [], completed: false }
            : e,
        );
        set({
          active: {
            ...a,
            plannedExercises: updatedPlanned,
            loggedExercises: updatedLogged,
            currentSetIndex: 0,
            restEndsAt: null,
          },
        });
      },

      startRest: (seconds) => {
        const a = get().active;
        if (!a) return;
        const s = seconds ?? a.defaultRestSeconds;
        set({ active: { ...a, restEndsAt: Date.now() + s * 1000 } });
      },

      stopRest: () => {
        const a = get().active;
        if (!a) return;
        set({ active: { ...a, restEndsAt: null } });
      },

      getBestSet: (exerciseRef, reps) =>
        bestSetFromHistory(get().history, exerciseRef, reps),

      isExerciseComplete: (exerciseIndex) => {
        const a = get().active;
        if (!a) return false;
        return a.loggedExercises[exerciseIndex]?.completed ?? false;
      },

      isSessionComplete: () => {
        const a = get().active;
        if (!a) return false;
        return a.loggedExercises.every((e) => e.completed);
      },
    }),
    {
      name: 'anvil.session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ active: s.active, history: s.history }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    },
  ),
);
