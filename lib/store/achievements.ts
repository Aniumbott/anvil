import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Tracks which achievements the user has unlocked.
 *
 * Detection logic lives in `lib/achievements/detect.ts`. Definitions in
 * `lib/achievements/definitions.ts`. This store just persists the unlocked
 * id set and timestamps so re-unlocking the same id doesn't show a toast
 * twice.
 */

export type AchievementsState = {
  /** Unlocked achievement id → unix-ms when first unlocked. */
  unlocked: Record<string, number>;
  /** Flips true after AsyncStorage rehydrates. Detection logic waits on this. */
  _hasHydrated: boolean;

  unlock: (id: string) => void;
  reset: () => void;
};

export const useAchievements = create<AchievementsState>()(
  persist(
    (set) => ({
      unlocked: {},
      _hasHydrated: false,
      unlock: (id) =>
        set((s) => {
          if (s.unlocked[id] !== undefined) return s;
          return { unlocked: { ...s.unlocked, [id]: Date.now() } };
        }),
      reset: () => set({ unlocked: {} }),
    }),
    {
      name: 'anvil.achievements',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ unlocked: s.unlocked }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._hasHydrated = true;
        }
      },
    },
  ),
);
