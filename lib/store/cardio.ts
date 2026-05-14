import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type CardioSport = 'run' | 'cycle' | 'row' | 'walk' | 'hiit' | 'circuit';

export type CardioInterval = {
  /** Work duration in seconds. */
  durationSeconds: number;
  /** Rest seconds AFTER this interval. */
  rest?: number;
  /** Free-text intensity hint shown during the work interval. */
  intensityHint?: string;
};

export type CardioSession = {
  id: string;
  sport: CardioSport;
  startedAt: number;
  durationSeconds: number;
  distanceMeters?: number;
  avgHr?: number;
  maxHr?: number;
  /** When present, this was an interval session; total durationSeconds aggregates rounds + rest. */
  intervals?: CardioInterval[];
  notes?: string;
};

export type CardioState = {
  sessions: CardioSession[];
  log: (s: Omit<CardioSession, 'id'>) => void;
  remove: (id: string) => void;
};

export const useCardio = create<CardioState>()(
  persist(
    (set) => ({
      sessions: [],

      log: (input) =>
        set((s) => ({
          sessions: [
            { ...input, id: `cardio-${Date.now()}` },
            ...s.sessions,
          ].slice(0, 365), // cap at one year of entries
        })),

      remove: (id) =>
        set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),
    }),
    {
      name: 'anvil.cardio',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const CARDIO_SPORT_LABELS: Record<CardioSport, string> = {
  run: 'Run',
  cycle: 'Cycle',
  row: 'Row',
  walk: 'Walk',
  hiit: 'HIIT',
  circuit: 'Circuit',
};
