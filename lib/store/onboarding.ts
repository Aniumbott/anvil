import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Tracks whether the user has completed onboarding.
 *
 * Used by `app/index.tsx` to decide whether to send a fresh device to
 * `/onboarding` instead of `(tabs)/train`. Also persists draft state
 * so users can resume a half-completed onboarding flow.
 */

export type OnboardingDraft = {
  step?: number;
  goals?: string[];
  equipment?: string[];
  daysPerWeek?: number;
  sessionMinutes?: number;
  sex?: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  age?: number;
  heightCm?: number;
  weightKg?: number;
  trainingYears?: number;
  experience?: 'novice' | 'intermediate' | 'advanced';
  injuriesText?: string;
  notes?: string;
};

export type OnboardingState = {
  completed: boolean;
  completedAt: number | null;
  /** Persisted draft so a user can resume mid-flow. */
  draft: OnboardingDraft;
  /** Flips true after AsyncStorage rehydrates. The index redirect waits on this. */
  _hasHydrated: boolean;

  setDraft: (patch: Partial<OnboardingDraft>) => void;
  complete: () => void;
  reset: () => void;
};

export const useOnboarding = create<OnboardingState>()(
  persist(
    (set) => ({
      completed: false,
      completedAt: null,
      draft: { step: 0 },
      _hasHydrated: false,

      setDraft: (patch) =>
        set((s) => ({ draft: { ...s.draft, ...patch } })),

      complete: () =>
        set({
          completed: true,
          completedAt: Date.now(),
          draft: { step: 0 },
        }),

      reset: () =>
        set({
          completed: false,
          completedAt: null,
          draft: { step: 0 },
        }),
    }),
    {
      name: 'anvil.onboarding',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        completed: s.completed,
        completedAt: s.completedAt,
        draft: s.draft,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._hasHydrated = true;
        }
      },
    },
  ),
);
