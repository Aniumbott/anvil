import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * User profile — physical parameters + demographics + training context.
 *
 * Persisted to AsyncStorage. Fields are optional and modal in the UI — the
 * user fills in what they want. Every value here gets passed to the Coach
 * via `buildAthleteContext()` (see `lib/agent/context.ts`) so the AI can
 * give grounded, body-specific responses.
 */

export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';

export type Profile = {
  displayName?: string;
  /** ISO yyyy-mm-dd. We compute age from this on read. */
  dob?: string;
  gender?: Gender;
  heightCm?: number;
  /** Free-form; we don't impose a category list. Optional. Used by AI to
   *  factor in known population baselines (e.g. mean strength standards). */
  ethnicity?: string;
  /** Years of serious training (consistent ≥3×/week). */
  trainingYears?: number;
  /** Free-form list of known injuries / sensitivities. */
  injuries?: string[];
  /** Free-form notes the user wants the AI to remember (e.g. "compete in 75kg class"). */
  notes?: string;
};

export type ProfileState = {
  profile: Profile;
  /** Flips true after AsyncStorage rehydrates. Required so AI agents don't
   *  build athlete context from empty defaults during the rehydration race. */
  _hasHydrated: boolean;
  setProfile: (patch: Partial<Profile>) => void;
  clear: () => void;
};

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      profile: {},
      _hasHydrated: false,

      setProfile: (patch) =>
        set((s) => ({
          profile: { ...s.profile, ...patch },
        })),

      clear: () => set({ profile: {} }),
    }),
    {
      name: 'anvil.profile',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ profile: s.profile }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    },
  ),
);

/** Compute age from yyyy-mm-dd. Returns undefined if dob is missing or unparseable. */
export function ageFromDob(dob: string | undefined): number | undefined {
  if (!dob) return undefined;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return undefined;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age >= 0 && age < 130 ? age : undefined;
}
