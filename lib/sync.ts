import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { z } from 'zod';
import { getAuthInstance, getFirestoreInstance } from '@/lib/firebase';
import { buildExport, type ExportPayload } from '@/lib/export';
import { useSettings } from '@/lib/settings';
import { useSession } from '@/lib/store/session';
import { useWorkoutBuilder } from '@/lib/store/workout';
import { usePrograms } from '@/lib/store/programs';
import { useBody } from '@/lib/store/body';
import { useCardio } from '@/lib/store/cardio';
import { useCoach } from '@/lib/store/coach';
import { useProfile } from '@/lib/store/profile';
import { useCustomExercises } from '@/lib/store/customExercises';
import { useCustomMobility } from '@/lib/store/customMobility';
import { useAchievements } from '@/lib/store/achievements';

/**
 * Cloud sync — manual backup + restore against a single Firestore document.
 *
 * Path: users/{uid}/cloud/backup
 *
 * Rationale: Anvil's full state is small (≤ 1 MiB even after a year of solo
 * use), Firestore documents allow up to 1 MiB per doc, and a single-document
 * snapshot avoids the complexity of per-collection sync + conflict resolution.
 *
 * AsyncStorage remains the primary persistence layer. The cloud is opt-in:
 * the user taps Backup or Restore in You → Account.
 */

const BACKUP_DOC_PATH = (uid: string) => ['users', uid, 'cloud', 'backup'] as const;

export type CloudBackupMeta = {
  uploadedAt: Date | null;
  schemaVersion: number;
  byteSize: number;
  sessionsCount: number;
  checkinsCount: number;
};

export class NotSignedInError extends Error {
  constructor() {
    super('Sign in to back up to the cloud.');
    this.name = 'NotSignedInError';
  }
}

function currentUid(): string {
  const u = getAuthInstance().currentUser;
  if (!u) throw new NotSignedInError();
  return u.uid;
}

/**
 * Write current local state to Firestore under the user's UID. Overwrites
 * any prior backup.
 */
export async function backupToCloud(): Promise<CloudBackupMeta> {
  const uid = currentUid();
  const db = getFirestoreInstance();
  const payload = buildExport();
  const path = BACKUP_DOC_PATH(uid);
  await setDoc(doc(db, path[0], path[1], path[2], path[3]), {
    payload,
    uploadedAt: serverTimestamp(),
  });
  return {
    uploadedAt: new Date(),
    schemaVersion: payload.schemaVersion,
    byteSize: new Blob([JSON.stringify(payload)]).size,
    sessionsCount: payload.session.history.length,
    checkinsCount: Object.keys(payload.body.checkins).length,
  };
}

/**
 * Fetch the backup metadata without hydrating any stores. Used to preview
 * what's in the cloud before the user commits to a restore.
 */
export async function fetchBackupMeta(): Promise<CloudBackupMeta | null> {
  const uid = currentUid();
  const db = getFirestoreInstance();
  const path = BACKUP_DOC_PATH(uid);
  const snap = await getDoc(doc(db, path[0], path[1], path[2], path[3]));
  if (!snap.exists()) return null;
  const data = snap.data() as { payload: ExportPayload; uploadedAt: { toDate?: () => Date } };
  const payload = data.payload;
  return {
    uploadedAt: data.uploadedAt?.toDate?.() ?? null,
    schemaVersion: payload.schemaVersion,
    byteSize: new Blob([JSON.stringify(payload)]).size,
    sessionsCount: payload.session.history.length,
    checkinsCount: Object.keys(payload.body.checkins).length,
  };
}

/**
 * Permissive structural schema for ExportPayload.
 *
 * We don't deeply validate every nested object — buildExport's TS types are
 * the source of truth — but we DO want a hard guarantee that the top-level
 * shape is right before we let it overwrite local data. A corrupt, partial,
 * or hand-edited cloud doc would otherwise silently wipe valid local stores.
 *
 * Nested values are typed as `any`/`unknown` (or permissive records) so
 * older schema versions still restore — we'd rather load a v1 backup that's
 * missing the `profile` field than refuse to restore at all.
 */
const ExportPayloadSchema = z
  .object({
    exportedAt: z.string(),
    schemaVersion: z.number(),
    settings: z
      .object({
        // v1 had `hapticsEnabled: boolean`. v2+ uses `feedbackMode`. Accept
        // either so older backups still restore — the migration is applied
        // below when the new field is missing.
        hapticsEnabled: z.boolean().optional(),
        feedbackMode: z.enum(['silent', 'haptic', 'anvil']).optional(),
        units: z
          .object({
            weight: z.enum(['kg', 'lb']),
            distance: z.enum(['km', 'mi']),
          })
          .optional(),
      })
      .passthrough(),
    profile: z.unknown().optional(),
    session: z.object({
      active: z.unknown().nullable(),
      history: z.array(z.unknown()),
    }),
    workoutBuilder: z.object({ draft: z.unknown().nullable() }),
    programs: z
      .object({
        activeProgramId: z.string().nullable(),
        // v3+: optional so v1/v2 backups still validate (they didn't carry
        // savedPrograms — those used to live only in AsyncStorage).
        savedPrograms: z.array(z.unknown()).optional(),
      })
      .passthrough(),
    body: z.object({
      checkins: z.record(z.string(), z.unknown()),
      measurements: z.record(z.string(), z.unknown()),
      mobility: z.array(z.unknown()),
    }),
    cardio: z.object({ sessions: z.array(z.unknown()) }),
    coach: z.object({ threads: z.array(z.unknown()) }),
    // v3+ optional fields — older backups won't include them, and that's
    // fine; the corresponding restore steps below treat missing as "keep
    // whatever's local".
    customExercises: z.array(z.unknown()).optional(),
    customMobility: z.array(z.unknown()).optional(),
    achievements: z.record(z.string(), z.number()).optional(),
  })
  .passthrough();

export class CorruptBackupError extends Error {
  constructor(details: string) {
    super(`Cloud backup is malformed and was not applied. ${details}`);
    this.name = 'CorruptBackupError';
  }
}

/**
 * Restore from cloud. Overwrites every local store. Returns the payload that
 * was applied. Throws if no backup exists, the payload fails structural
 * validation, or any store mutation throws — in which case all stores are
 * rolled back to their pre-restore state.
 */
export async function restoreFromCloud(): Promise<ExportPayload> {
  const uid = currentUid();
  const db = getFirestoreInstance();
  const path = BACKUP_DOC_PATH(uid);
  const snap = await getDoc(doc(db, path[0], path[1], path[2], path[3]));
  if (!snap.exists()) throw new Error('No backup found in the cloud.');
  const data = snap.data() as { payload: unknown };

  // 1. Validate before touching any store. Bad payload → no mutation at all.
  const parsed = ExportPayloadSchema.safeParse(data.payload);
  if (!parsed.success) {
    const summary = parsed.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join('.') || '<root>'}: ${i.message}`)
      .join('; ');
    throw new CorruptBackupError(summary);
  }
  const p = parsed.data as unknown as ExportPayload;

  // 2. Snapshot every store field we're about to overwrite, so a partial
  //    failure mid-apply can be rolled back atomically.
  const snapshot = {
    feedbackMode: useSettings.getState().feedbackMode,
    units: useSettings.getState().units,
    profile: useProfile.getState().profile,
    sessionActive: useSession.getState().active,
    sessionHistory: useSession.getState().history,
    builderDraft: useWorkoutBuilder.getState().draft,
    activeProgramId: usePrograms.getState().activeProgramId,
    savedPrograms: usePrograms.getState().savedPrograms,
    bodyCheckins: useBody.getState().checkins,
    bodyMeasurements: useBody.getState().measurements,
    bodyMobility: useBody.getState().mobility,
    cardioSessions: useCardio.getState().sessions,
    coachThreads: useCoach.getState().threads,
    customExercises: useCustomExercises.getState().exercises,
    customMobility: useCustomMobility.getState().routines,
    achievementsUnlocked: useAchievements.getState().unlocked,
  };

  // Resolve feedback mode from new field, falling back to migrating from v1's
  // hapticsEnabled boolean if only the legacy field is present.
  const legacySettings = p.settings as unknown as {
    feedbackMode?: 'silent' | 'haptic' | 'anvil';
    hapticsEnabled?: boolean;
  };
  const resolvedFeedbackMode: 'silent' | 'haptic' | 'anvil' =
    legacySettings.feedbackMode ??
    (legacySettings.hapticsEnabled === false ? 'silent' : 'haptic');

  try {
    useSettings.setState({
      feedbackMode: resolvedFeedbackMode,
      units: p.settings.units,
    });
    if (p.profile) {
      useProfile.setState({ profile: p.profile });
    }
    useSession.setState({
      active: p.session.active,
      history: p.session.history,
    });
    useWorkoutBuilder.setState({ draft: p.workoutBuilder.draft });
    usePrograms.setState({
      activeProgramId: p.programs.activeProgramId,
      // Only overwrite savedPrograms when the payload carries it (v3+).
      // For v1/v2 backups we leave local savedPrograms alone — otherwise
      // restoring an old backup would silently wipe AI-generated programs.
      ...(p.programs.savedPrograms !== undefined
        ? { savedPrograms: p.programs.savedPrograms }
        : {}),
    });
    useBody.setState({
      checkins: p.body.checkins,
      measurements: p.body.measurements,
      mobility: p.body.mobility,
    });
    useCardio.setState({ sessions: p.cardio.sessions });
    useCoach.setState({ threads: p.coach.threads });
    if (p.customExercises !== undefined) {
      useCustomExercises.setState({ exercises: p.customExercises });
    }
    if (p.customMobility !== undefined) {
      useCustomMobility.getState().replaceAll(p.customMobility);
    }
    if (p.achievements !== undefined) {
      useAchievements.setState({ unlocked: p.achievements });
    }
  } catch (e) {
    // Roll back atomically — if any store mutation throws (extremely rare
    // with Zustand, but defensive), we restore every prior value so the
    // user isn't left with a half-restored device.
    useSettings.setState({
      feedbackMode: snapshot.feedbackMode,
      units: snapshot.units,
    });
    useProfile.setState({ profile: snapshot.profile });
    useSession.setState({
      active: snapshot.sessionActive,
      history: snapshot.sessionHistory,
    });
    useWorkoutBuilder.setState({ draft: snapshot.builderDraft });
    usePrograms.setState({
      activeProgramId: snapshot.activeProgramId,
      savedPrograms: snapshot.savedPrograms,
    });
    useBody.setState({
      checkins: snapshot.bodyCheckins,
      measurements: snapshot.bodyMeasurements,
      mobility: snapshot.bodyMobility,
    });
    useCardio.setState({ sessions: snapshot.cardioSessions });
    useCoach.setState({ threads: snapshot.coachThreads });
    useCustomExercises.setState({ exercises: snapshot.customExercises });
    useCustomMobility.getState().replaceAll(snapshot.customMobility);
    useAchievements.setState({ unlocked: snapshot.achievementsUnlocked });
    throw new Error(
      `Restore failed mid-apply and was rolled back: ${e instanceof Error ? e.message : String(e)}`,
    );
  }

  return p;
}
