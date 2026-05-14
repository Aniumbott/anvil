import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Programs store — tracks which template is the user's active program.
 *
 * Programs themselves are static, bundled in `data/programs.ts`. Only the
 * active-program preference is user-mutable, so this store stays tiny.
 * Phase 4 (Firestore) will let users save customized clones; for v1 the
 * 6 baked-in programs are read-only.
 */
export type ProgramsState = {
  activeProgramId: string | null;
  setActive: (id: string | null) => void;
};

export const usePrograms = create<ProgramsState>()(
  persist(
    (set) => ({
      activeProgramId: null,
      setActive: (id) => set({ activeProgramId: id }),
    }),
    {
      name: 'anvil.programs',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
