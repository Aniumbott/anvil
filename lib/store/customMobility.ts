import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { MobilityRoutine } from '@/data/mobility';

/**
 * User-authored mobility routines.
 *
 * Persisted to AsyncStorage only (no Firestore writes). Bundled routines
 * stay read-only in `data/mobility.ts`; this store sits in front of them
 * via `lib/repo/library.ts` so custom routines show up alongside built-ins
 * everywhere mobility is rendered.
 *
 * Custom routine ids are prefixed with `custom-mob-` to avoid colliding
 * with bundled slugs.
 */

export type CustomMobilityState = {
  routines: MobilityRoutine[];
  /** Flips true after AsyncStorage rehydrates. Mirrors the pattern used by
   *  the other stores so sync.ts can gate on it during a cold-start restore. */
  _hasHydrated: boolean;

  add: (input: Omit<MobilityRoutine, 'id'> & { id?: string }) => MobilityRoutine;
  update: (id: string, patch: Partial<Omit<MobilityRoutine, 'id'>>) => void;
  remove: (id: string) => void;
  /** Replace the whole routine list (used by cloud restore). */
  replaceAll: (routines: MobilityRoutine[]) => void;
};

function newId(): string {
  return `custom-mob-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Sum the durations of a routine's moves and convert to whole minutes. */
function estimateMinutes(moves: MobilityRoutine['moves']): number {
  const seconds = moves.reduce((s, m) => s + (m.duration ?? 0), 0);
  return Math.max(1, Math.round(seconds / 60));
}

export const useCustomMobility = create<CustomMobilityState>()(
  persist(
    (set) => ({
      routines: [],
      _hasHydrated: false,

      add: (input) => {
        const id = input.id && input.id.startsWith('custom-mob-') ? input.id : newId();
        const routine: MobilityRoutine = {
          ...input,
          id,
          estimatedMinutes: input.estimatedMinutes ?? estimateMinutes(input.moves),
        };
        set((s) => ({ routines: [routine, ...s.routines] }));
        return routine;
      },

      update: (id, patch) =>
        set((s) => ({
          routines: s.routines.map((r) => {
            if (r.id !== id) return r;
            const merged = { ...r, ...patch, id } as MobilityRoutine;
            // Recompute estimatedMinutes when moves change so the list view
            // doesn't show a stale "~5 min" badge after the user edits.
            if (patch.moves && patch.moves !== r.moves) {
              merged.estimatedMinutes = estimateMinutes(merged.moves);
            }
            return merged;
          }),
        })),

      remove: (id) =>
        set((s) => ({ routines: s.routines.filter((r) => r.id !== id) })),

      replaceAll: (routines) => set({ routines }),
    }),
    {
      name: 'anvil.customMobility',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ routines: s.routines }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    },
  ),
);
