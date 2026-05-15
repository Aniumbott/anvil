import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Exercise, Program } from '@/lib/types';
import type { EquipmentInfo } from '@/data/equipmentInfo';
import type { MobilityRoutine } from '@/data/mobility';

/**
 * Persistent library overrides.
 *
 * The app ships with bundled JSON data (equipment, exercises, programs,
 * mobility) so first-launch is instant and works offline. On launch, if
 * the device is online, we fetch the latest data from Firestore and write
 * it here. Subsequent reads prefer this store over bundled. If a sync
 * fails or the device is offline, bundled data continues to serve.
 *
 * The repo layer (`lib/repo/library.ts`) merges store → bundled at read
 * time. Consumers should never read this store directly.
 *
 * Persisted to AsyncStorage under 'anvil.library'.
 */

export type LibrarySyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export type LibraryState = {
  /** Firestore-sourced equipment info, keyed by slug. Empty until first sync. */
  equipment: Record<string, EquipmentInfo>;
  /** Firestore-sourced exercises. Empty until first sync. */
  exercises: Exercise[];
  /** Firestore-sourced programs. Empty until first sync. */
  programs: Program[];
  /** Firestore-sourced mobility routines. Empty until first sync. */
  mobility: MobilityRoutine[];

  /** Unix ms timestamp of last successful sync. null if never. */
  syncedAt: number | null;
  /** Current sync status. Not persisted (resets to 'idle' on restart). */
  status: LibrarySyncStatus;
  /** Last sync error message, if any. Not persisted. */
  lastError: string | null;

  // ── actions ──
  applySync: (data: {
    equipment?: Record<string, EquipmentInfo>;
    exercises?: Exercise[];
    programs?: Program[];
    mobility?: MobilityRoutine[];
  }) => void;
  setStatus: (status: LibrarySyncStatus, error?: string | null) => void;
  clear: () => void;
};

const STALE_AFTER_MS = 24 * 60 * 60 * 1000; // 24h

export const useLibrary = create<LibraryState>()(
  persist(
    (set) => ({
      equipment: {},
      exercises: [],
      programs: [],
      mobility: [],
      syncedAt: null,
      status: 'idle' as LibrarySyncStatus,
      lastError: null,

      applySync: ({ equipment, exercises, programs, mobility }) =>
        set((s) => ({
          equipment: equipment ?? s.equipment,
          exercises: exercises ?? s.exercises,
          programs: programs ?? s.programs,
          mobility: mobility ?? s.mobility,
          syncedAt: Date.now(),
          status: 'synced',
          lastError: null,
        })),

      setStatus: (status, error = null) =>
        set({ status, lastError: error }),

      clear: () =>
        set({
          equipment: {},
          exercises: [],
          programs: [],
          mobility: [],
          syncedAt: null,
          status: 'idle',
          lastError: null,
        }),
    }),
    {
      name: 'anvil.library',
      storage: createJSONStorage(() => AsyncStorage),
      // Status + lastError reset on every launch — don't persist them.
      partialize: (s) => ({
        equipment: s.equipment,
        exercises: s.exercises,
        programs: s.programs,
        mobility: s.mobility,
        syncedAt: s.syncedAt,
      }),
    },
  ),
);

/** Returns true if the library cache is older than 24h (or never synced). */
export function isLibraryStale(syncedAt: number | null): boolean {
  if (syncedAt === null) return true;
  return Date.now() - syncedAt > STALE_AFTER_MS;
}
