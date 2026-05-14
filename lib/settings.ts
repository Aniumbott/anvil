import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type WeightUnit = 'kg' | 'lb';
export type DistanceUnit = 'km' | 'mi';

export type SettingsState = {
  /** Whether the app emits haptic feedback. Default true (Android only — web is always no-op). */
  hapticsEnabled: boolean;
  units: { weight: WeightUnit; distance: DistanceUnit };

  setHapticsEnabled: (enabled: boolean) => void;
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
 */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      hapticsEnabled: true,
      units: { weight: 'kg', distance: 'km' },

      setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
      setWeightUnit: (unit) =>
        set((s) => ({ units: { ...s.units, weight: unit } })),
      setDistanceUnit: (unit) =>
        set((s) => ({ units: { ...s.units, distance: unit } })),
    }),
    {
      name: 'anvil.settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
