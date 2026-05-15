import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RecapStats } from '@/lib/agent/weeklyRecap';

/**
 * Stored weekly recaps.
 *
 * Keyed by the ISO week-end date (yyyy-mm-dd, Monday). One recap per week.
 * The Train tab surfaces the most recent unread recap; tapping it marks it
 * read.
 */

export type StoredRecap = {
  /** yyyy-mm-dd (the Monday that ended the recapped week). */
  weekKey: string;
  stats: RecapStats;
  narrative: string;
  generatedAt: number;
  read: boolean;
};

export type RecapState = {
  recaps: Record<string, StoredRecap>;
  save: (r: StoredRecap) => void;
  markRead: (weekKey: string) => void;
  remove: (weekKey: string) => void;
  /** Returns recaps sorted newest first. */
  list: () => StoredRecap[];
  /** The most recently generated recap, or undefined. */
  latest: () => StoredRecap | undefined;
};

export const useRecaps = create<RecapState>()(
  persist(
    (set, get) => ({
      recaps: {},

      save: (r) => set((s) => ({ recaps: { ...s.recaps, [r.weekKey]: r } })),

      markRead: (weekKey) =>
        set((s) => {
          const existing = s.recaps[weekKey];
          if (!existing) return s;
          return { recaps: { ...s.recaps, [weekKey]: { ...existing, read: true } } };
        }),

      remove: (weekKey) =>
        set((s) => {
          const next = { ...s.recaps };
          delete next[weekKey];
          return { recaps: next };
        }),

      list: () =>
        Object.values(get().recaps).sort((a, b) => b.generatedAt - a.generatedAt),

      latest: () => {
        const all = Object.values(get().recaps);
        return all.length === 0
          ? undefined
          : all.reduce((latest, r) =>
              !latest || r.generatedAt > latest.generatedAt ? r : latest,
            );
      },
    }),
    {
      name: 'anvil.recaps',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Returns the yyyy-mm-dd of the most recent past Monday (00:00 local time). */
export function lastMondayKey(d: Date = new Date()): string {
  const day = d.getDay();
  // day of week: 0 = Sun, 1 = Mon ...
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(d);
  monday.setDate(d.getDate() - daysSinceMonday);
  monday.setHours(0, 0, 0, 0);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dd = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
