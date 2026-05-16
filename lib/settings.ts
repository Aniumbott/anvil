import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type WeightUnit = 'kg' | 'lb';
export type DistanceUnit = 'km' | 'mi';

/**
 * Three-mode feedback for presses, set logs, PR detection, etc.
 *
 *   - silent : nothing. UI is purely visual.
 *   - haptic : vibration via expo-haptics. Android-only (web/iOS no-op for haptics).
 *   - anvil  : short percussive WAV samples via expo-av. Works on web + Android.
 *              Maps the 4 sample voices to the existing haptic intensity tiers.
 *
 * Defaults to 'haptic' on first install (matches the prior `hapticsEnabled = true`
 * behavior); the migrate() handler below preserves a user's old setting if they
 * had explicitly disabled haptics.
 */
export type FeedbackMode = 'silent' | 'haptic' | 'anvil';

export type SettingsState = {
  feedbackMode: FeedbackMode;
  units: { weight: WeightUnit; distance: DistanceUnit };

  setFeedbackMode: (mode: FeedbackMode) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  setDistanceUnit: (unit: DistanceUnit) => void;
};

/**
 * Anvil's persisted preference store.
 *
 * Survives across app restarts via AsyncStorage. Read synchronously
 * inside components with `useSettings()` (Zustand hook), or outside
 * React with `useSettings.getState()`.
 *
 * Theme lives in design/theme.tsx for historical reasons; consolidate
 * when we tackle the settings refactor in Phase 4.
 *
 * Storage version: 2. Migrated from v1 (which had `hapticsEnabled: boolean`).
 */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      feedbackMode: 'haptic',
      units: { weight: 'kg', distance: 'km' },

      setFeedbackMode: (mode) => set({ feedbackMode: mode }),
      setWeightUnit: (unit) =>
        set((s) => ({ units: { ...s.units, weight: unit } })),
      setDistanceUnit: (unit) =>
        set((s) => ({ units: { ...s.units, distance: unit } })),
    }),
    {
      name: 'anvil.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      partialize: (s) => ({
        feedbackMode: s.feedbackMode,
        units: s.units,
      }),
      migrate: (persisted: unknown, fromVersion: number) => {
        // v1 had `hapticsEnabled: boolean`. Map true → 'haptic', false → 'silent'.
        // 'anvil' is not chosen by migration — users opt in explicitly.
        if (fromVersion < 2 && persisted && typeof persisted === 'object') {
          const old = persisted as {
            hapticsEnabled?: boolean;
            units?: { weight: WeightUnit; distance: DistanceUnit };
          };
          return {
            feedbackMode: old.hapticsEnabled === false ? 'silent' : 'haptic',
            units: old.units ?? { weight: 'kg', distance: 'km' },
          } as Partial<SettingsState>;
        }
        return persisted as Partial<SettingsState>;
      },
    },
  ),
);
