import {
  collection,
  getDocs,
  type DocumentData,
} from 'firebase/firestore';
import type { Equipment, Exercise, Program } from '@/lib/types';
import type { EquipmentInfo } from '@/data/equipmentInfo';
import { EQUIPMENT_INFO as BUNDLED_EQUIPMENT } from '@/data/equipmentInfo';
import type { MobilityRoutine } from '@/data/mobility';
import { MOBILITY_ROUTINES as BUNDLED_MOBILITY } from '@/data/mobility';
import { PROGRAMS as BUNDLED_PROGRAMS } from '@/data/programs';
import { EXERCISES as BUNDLED_HAND } from '@/data/exercises';
import { CURATED_EXERCISES as BUNDLED_CURATED } from '@/data/exercises-curated';
import { useLibrary, isLibraryStale } from '@/lib/store/library';
import { useCustomExercises } from '@/lib/store/customExercises';
import { useCustomMobility } from '@/lib/store/customMobility';
import { usePrograms } from '@/lib/store/programs';
import { getFirestoreInstance, isFirebaseConfigured } from '@/lib/firebase';

/**
 * Library data repository.
 *
 * Read path: store → bundled.
 *   - When the Firestore-sourced store has data for a slug/id, return it.
 *   - Otherwise fall back to the bundled JSON shipped with the app.
 *
 * Write path: only `syncLibrary()` populates the store. UI doesn't write
 * directly to library data (that's user data; lives in other stores).
 *
 * Bundled fallback means the app is always functional — first launch
 * (no sync yet), offline launches, and Firestore outages all keep working.
 */

// ─── Bundled merge helpers ────────────────────────────────────────────

const BUNDLED_EXERCISES: Exercise[] = (() => {
  const seen = new Set<string>();
  const out: Exercise[] = [];
  for (const e of BUNDLED_HAND) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  for (const e of BUNDLED_CURATED) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
})();

// ─── Synchronous getters (use bundled if store empty) ─────────────────

export function getEquipmentInfo(slug: Equipment): EquipmentInfo {
  const override = useLibrary.getState().equipment[slug];
  return override ?? BUNDLED_EQUIPMENT[slug];
}

export function getAllEquipmentInfo(): Record<Equipment, EquipmentInfo> {
  const overrides = useLibrary.getState().equipment;
  if (Object.keys(overrides).length === 0) return BUNDLED_EQUIPMENT;
  return { ...BUNDLED_EQUIPMENT, ...overrides };
}

export function getAllExercises(): Exercise[] {
  const overrides = useLibrary.getState().exercises;
  const customs = useCustomExercises.getState().exercises;
  const base = overrides.length === 0 ? BUNDLED_EXERCISES : overrides;
  if (customs.length === 0) return base;
  // Customs override any colliding id (user's customization wins).
  const customIds = new Set(customs.map((c) => c.id));
  return [...customs, ...base.filter((e) => !customIds.has(e.id))];
}

export function getAllPrograms(): Program[] {
  const overrides = useLibrary.getState().programs;
  const userSaved = usePrograms.getState().savedPrograms;
  const base = overrides.length === 0 ? BUNDLED_PROGRAMS : overrides;
  if (userSaved.length === 0) return base;
  const userIds = new Set(userSaved.map((p) => p.id));
  return [...userSaved, ...base.filter((p) => !userIds.has(p.id))];
}

export function getAllMobility(): MobilityRoutine[] {
  const overrides = useLibrary.getState().mobility;
  const customs = useCustomMobility.getState().routines;
  const base = overrides.length === 0 ? BUNDLED_MOBILITY : overrides;
  if (customs.length === 0) return base;
  // User customs win over any bundled / synced routine sharing the same id
  // (e.g. when the user clones a bundled routine to customize the timings).
  const customIds = new Set(customs.map((c) => c.id));
  return [...customs, ...base.filter((r) => !customIds.has(r.id))];
}

export function getProgramById(id: string): Program | undefined {
  // 1) Check user-saved programs (AI-generated, custom) first — these
  //    override anything bundled / cloud-synced with the same id.
  const userSaved = usePrograms.getState().savedPrograms.find((p) => p.id === id);
  if (userSaved) return userSaved;
  // 2) Then the library (bundled + Firestore overlay).
  return getAllPrograms().find((p) => p.id === id);
}

export function getMobilityRoutineById(id: string): MobilityRoutine | undefined {
  return getAllMobility().find((r) => r.id === id);
}

export function getProgramWorkout(programId: string, workoutId: string) {
  const program = getProgramById(programId);
  if (!program) return undefined;
  return program.workouts.find((w) => w.id === workoutId);
}

// ─── React hooks (subscribe to overrides) ─────────────────────────────

export function useEquipmentInfo(slug: Equipment | undefined): EquipmentInfo | undefined {
  const override = useLibrary((s) => (slug ? s.equipment[slug] : undefined));
  if (!slug) return undefined;
  return override ?? BUNDLED_EQUIPMENT[slug];
}

export function useAllExercises(): Exercise[] {
  const overrides = useLibrary((s) => s.exercises);
  const customs = useCustomExercises((s) => s.exercises);
  const base = overrides.length === 0 ? BUNDLED_EXERCISES : overrides;
  if (customs.length === 0) return base;
  const customIds = new Set(customs.map((c) => c.id));
  return [...customs, ...base.filter((e) => !customIds.has(e.id))];
}

export function useAllPrograms(): Program[] {
  const overrides = useLibrary((s) => s.programs);
  const userSaved = usePrograms((s) => s.savedPrograms);
  const base = overrides.length === 0 ? BUNDLED_PROGRAMS : overrides;
  if (userSaved.length === 0) return base;
  // User-saved programs win over library entries with the same id.
  const userIds = new Set(userSaved.map((p) => p.id));
  return [...userSaved, ...base.filter((p) => !userIds.has(p.id))];
}

export function useAllMobility(): MobilityRoutine[] {
  const overrides = useLibrary((s) => s.mobility);
  const customs = useCustomMobility((s) => s.routines);
  const base = overrides.length === 0 ? BUNDLED_MOBILITY : overrides;
  if (customs.length === 0) return base;
  const customIds = new Set(customs.map((c) => c.id));
  return [...customs, ...base.filter((r) => !customIds.has(r.id))];
}

// ─── Firestore sync ───────────────────────────────────────────────────

const COLLECTION = {
  equipment: 'library/v1/equipment',
  exercises: 'library/v1/exercises',
  programs: 'library/v1/programs',
  mobility: 'library/v1/mobility',
} as const;

async function fetchCollection<T>(path: string): Promise<T[]> {
  const db = getFirestoreInstance();
  const snap = await getDocs(collection(db, path));
  const items: T[] = [];
  snap.forEach((doc) => {
    const data = doc.data() as DocumentData;
    items.push(data as T);
  });
  return items;
}

/**
 * Pulls the latest library from Firestore and writes it to the store.
 *
 * No-ops silently if Firebase isn't configured. Throws on network errors
 * so callers can surface them — but callers (background sync) should
 * generally swallow errors and log them.
 */
export async function syncLibrary(opts: { force?: boolean } = {}): Promise<void> {
  if (!isFirebaseConfigured()) {
    return;
  }

  const { syncedAt, status } = useLibrary.getState();

  if (status === 'syncing') return;
  if (!opts.force && !isLibraryStale(syncedAt)) {
    return;
  }

  useLibrary.getState().setStatus('syncing');

  try {
    const [equipmentDocs, exercises, programs, mobility] = await Promise.all([
      fetchCollection<EquipmentInfo & { id: string }>(COLLECTION.equipment),
      fetchCollection<Exercise>(COLLECTION.exercises),
      fetchCollection<Program>(COLLECTION.programs),
      fetchCollection<MobilityRoutine>(COLLECTION.mobility),
    ]);

    // Convert equipment array into the slug-keyed map.
    const equipment: Record<string, EquipmentInfo> = {};
    for (const doc of equipmentDocs) {
      if (doc.id) equipment[doc.id] = doc;
    }

    useLibrary.getState().applySync({
      equipment: Object.keys(equipment).length > 0 ? equipment : undefined,
      exercises: exercises.length > 0 ? exercises : undefined,
      programs: programs.length > 0 ? programs : undefined,
      mobility: mobility.length > 0 ? mobility : undefined,
    });
  } catch (error) {
    let message = error instanceof Error ? error.message : 'Sync failed';
    // Permission-denied happens when firestore.rules don't allow reads on
    // library/v1/*. Surface a self-explaining message instead of the raw
    // Firebase string so the user knows exactly what to fix and that the
    // app keeps working from bundled content meanwhile.
    if (/permission|insufficient|denied/i.test(message)) {
      message =
        "Library couldn't sync — Firestore rules don't allow reads on library/v1/*. " +
        "Deploy the updated firestore.rules (firebase deploy --only firestore:rules). " +
        "Anvil keeps working from bundled content in the meantime.";
    }
    useLibrary.getState().setStatus('error', message);
    throw new Error(message);
  }
}

/**
 * Kicks off a background sync. Errors are swallowed (logged via store
 * lastError). Safe to call on app start.
 */
export function syncLibraryInBackground(opts: { force?: boolean } = {}): void {
  syncLibrary(opts).catch(() => {
    // setStatus('error') has already been called in syncLibrary.
  });
}
