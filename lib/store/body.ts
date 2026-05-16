import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { MuscleGroup } from '@/lib/types';

/**
 * Body & recovery store.
 *
 * Three datasets, all keyed by date / month for easy lookup:
 *   checkins[date]         · daily check-in (bodyweight, sleep, readiness, soreness, notes)
 *   measurements[month]    · monthly tape measurements
 *   mobilitySessions[]     · completed mobility routines
 *
 * Each is persisted to AsyncStorage. Phase 4-final will dual-write to
 * Firestore via Health Connect intake on Android.
 */

/** Soreness intensity per muscle group. 1 = slight, 2 = moderate, 3 = severe. */
export type SorenessLevel = 1 | 2 | 3;

export type DailyCheckin = {
  /** ISO yyyy-mm-dd. */
  date: string;
  bodyweightKg?: number;
  sleepHours?: number;
  /** 1-10. */
  readiness?: number;
  soreness?: Partial<Record<MuscleGroup, SorenessLevel>>;
  notes?: string;
  createdAt: number;
  /** 0-100 derived score (computed at save time so trends queries stay cheap). */
  recoveryScore?: number;
};

export type Measurements = {
  /** yyyy-mm. */
  yearMonth: string;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  leftArmCm?: number;
  rightArmCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  leftCalfCm?: number;
  rightCalfCm?: number;
  bodyFatPct?: number;
  notes?: string;
  createdAt: number;
};

export type MobilityEntry = {
  id: string;
  routineId: string;
  completedAt: number;
  durationSeconds: number;
};

export type BodyState = {
  checkins: Record<string, DailyCheckin>;
  measurements: Record<string, Measurements>;
  mobility: MobilityEntry[];
  /** Flips true after AsyncStorage rehydrates. Required so AI agents don't
   *  read empty check-ins / mobility log during the rehydration race. */
  _hasHydrated: boolean;

  saveCheckin: (input: Omit<DailyCheckin, 'createdAt' | 'recoveryScore'>) => void;
  getCheckin: (date: string) => DailyCheckin | undefined;
  recentCheckins: (days: number) => DailyCheckin[];

  saveMeasurements: (input: Omit<Measurements, 'createdAt'>) => void;
  getMeasurements: (yearMonth: string) => Measurements | undefined;

  logMobility: (routineId: string, durationSeconds: number) => void;
};

/**
 * Derived recovery score (0-100). Transparent formula:
 *   sleep × 0.4 + readiness × 0.3 − avgSoreness × 0.3
 * Normalized so 100 = great, 0 = wreck. Missing inputs reduce the formula
 * proportionally and don't penalize.
 */
function computeRecoveryScore(c: Omit<DailyCheckin, 'recoveryScore' | 'createdAt'>): number | undefined {
  const partials: number[] = [];
  if (c.sleepHours !== undefined) {
    // 8h = 100; 4h = 0; clamp 0-100
    const sleepPct = Math.max(0, Math.min(100, ((c.sleepHours - 4) / 4) * 100));
    partials.push(sleepPct * 0.4);
  }
  if (c.readiness !== undefined) {
    partials.push((c.readiness / 10) * 100 * 0.3);
  }
  if (c.soreness && Object.keys(c.soreness).length > 0) {
    const values = Object.values(c.soreness) as SorenessLevel[];
    const avg = values.reduce((s, v) => s + v, 0) / values.length;
    // 1 -> 100*0.3, 3 -> 0
    const sorenessPct = Math.max(0, ((3 - avg) / 2) * 100);
    partials.push(sorenessPct * 0.3);
  }
  if (partials.length === 0) return undefined;
  return Math.round(partials.reduce((a, b) => a + b, 0));
}

export const useBody = create<BodyState>()(
  persist(
    (set, get) => ({
      checkins: {},
      measurements: {},
      mobility: [],
      _hasHydrated: false,

      saveCheckin: (input) => {
        const recoveryScore = computeRecoveryScore(input);
        const entry: DailyCheckin = {
          ...input,
          createdAt: Date.now(),
          recoveryScore,
        };
        set((s) => ({ checkins: { ...s.checkins, [input.date]: entry } }));
      },

      getCheckin: (date) => get().checkins[date],

      recentCheckins: (days) => {
        const out: DailyCheckin[] = [];
        const today = new Date();
        for (let i = 0; i < days; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const key = isoDate(d);
          const c = get().checkins[key];
          if (c) out.push(c);
        }
        return out;
      },

      saveMeasurements: (input) => {
        const entry: Measurements = { ...input, createdAt: Date.now() };
        set((s) => ({
          measurements: { ...s.measurements, [input.yearMonth]: entry },
        }));
      },

      getMeasurements: (ym) => get().measurements[ym],

      logMobility: (routineId, durationSeconds) =>
        set((s) => ({
          mobility: [
            { id: `mob-${Date.now()}`, routineId, completedAt: Date.now(), durationSeconds },
            ...s.mobility,
          ].slice(0, 200), // cap stored entries
        })),
    }),
    {
      name: 'anvil.body',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        checkins: s.checkins,
        measurements: s.measurements,
        mobility: s.mobility,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    },
  ),
);

/** Returns ISO date for the local day (not UTC). */
export function isoDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isoMonth(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}
