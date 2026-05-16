import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Program } from '@/lib/types';

/**
 * Programs store.
 *
 * Two sources of programs:
 *   1. Built-in templates from data/programs.ts (read-only).
 *   2. savedPrograms — user-authored or AI-generated, persisted here.
 *
 * activeProgramId can reference either. The Plan tab and /programs route
 * union the two sources for display.
 */

export type ProgramsState = {
  /** id of the active program (built-in or user-saved). null = none. */
  activeProgramId: string | null;
  /** AI-generated or user-authored programs. Read-write. */
  savedPrograms: Program[];
  /** Flips true after AsyncStorage rehydrates. Required so AI agents don't
   *  see a null activeProgramId during the rehydration race. */
  _hasHydrated: boolean;

  setActive: (id: string | null) => void;
  addSavedProgram: (p: Program) => void;
  removeSavedProgram: (id: string) => void;
  renameSavedProgram: (id: string, name: string) => void;
};

export const usePrograms = create<ProgramsState>()(
  persist(
    (set) => ({
      activeProgramId: null,
      savedPrograms: [],
      _hasHydrated: false,

      setActive: (id) => set({ activeProgramId: id }),

      addSavedProgram: (p) =>
        set((s) => {
          // De-dupe by id; later one wins (so 're-generate with same id' replaces).
          const filtered = s.savedPrograms.filter((x) => x.id !== p.id);
          return { savedPrograms: [p, ...filtered] };
        }),

      removeSavedProgram: (id) =>
        set((s) => ({
          savedPrograms: s.savedPrograms.filter((p) => p.id !== id),
          activeProgramId: s.activeProgramId === id ? null : s.activeProgramId,
        })),

      renameSavedProgram: (id, name) =>
        set((s) => ({
          savedPrograms: s.savedPrograms.map((p) => (p.id === id ? { ...p, name } : p)),
        })),
    }),
    {
      name: 'anvil.programs',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        activeProgramId: s.activeProgramId,
        savedPrograms: s.savedPrograms,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    },
  ),
);
