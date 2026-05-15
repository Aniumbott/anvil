import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Tracks per-device usage of the built-in onboarding API key.
 *
 * Cap: 3 total runs per device, lifetime. This is plenty for anyone running
 * onboarding legitimately; abusers get cut off quickly without affecting
 * anyone else's quota.
 */

const MAX_RUNS = 3;

export type OnboardingUsageState = {
  /** Total number of onboarding completions on this device. */
  runs: number;

  /** Whether the user has any onboarding budget left. */
  canRun: () => boolean;

  /** Increment after a successful onboarding completion. */
  recordRun: () => void;

  /** Reset (for dev / debugging). */
  reset: () => void;
};

export const useOnboardingUsage = create<OnboardingUsageState>()(
  persist(
    (set, get) => ({
      runs: 0,
      canRun: () => get().runs < MAX_RUNS,
      recordRun: () => set((s) => ({ runs: s.runs + 1 })),
      reset: () => set({ runs: 0 }),
    }),
    {
      name: 'anvil.onboardingUsage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ runs: s.runs }),
    },
  ),
);

export const ONBOARDING_MAX_RUNS = MAX_RUNS;
