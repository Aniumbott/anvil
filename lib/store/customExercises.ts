import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Exercise } from '@/lib/types';

/**
 * User-added custom exercises.
 *
 * Persisted to AsyncStorage. Merged into search results by the library
 * repo so they appear alongside bundled and Firestore-sourced exercises.
 *
 * Custom exercise ids are prefixed with `custom-` to avoid collisions
 * with the canonical id space.
 */

export type CustomExerciseState = {
  exercises: Exercise[];
  add: (e: Omit<Exercise, 'id'> & { id?: string }) => Exercise;
  update: (id: string, patch: Partial<Exercise>) => void;
  remove: (id: string) => void;
  clear: () => void;
};

function newId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useCustomExercises = create<CustomExerciseState>()(
  persist(
    (set) => ({
      exercises: [],

      add: (e) => {
        const id = e.id && e.id.startsWith('custom-') ? e.id : newId();
        const exercise: Exercise = {
          ...e,
          aliases: e.aliases ?? [],
          instructions: e.instructions ?? [],
          id,
        };
        set((s) => ({ exercises: [...s.exercises, exercise] }));
        return exercise;
      },

      update: (id, patch) =>
        set((s) => ({
          exercises: s.exercises.map((e) => (e.id === id ? { ...e, ...patch, id } : e)),
        })),

      remove: (id) =>
        set((s) => ({
          exercises: s.exercises.filter((e) => e.id !== id),
        })),

      clear: () => set({ exercises: [] }),
    }),
    {
      name: 'anvil.customExercises',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
