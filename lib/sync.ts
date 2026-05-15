import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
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
 * Restore from cloud. Overwrites every local store. Returns the payload that
 * was applied. Throws if no backup exists.
 */
export async function restoreFromCloud(): Promise<ExportPayload> {
  const uid = currentUid();
  const db = getFirestoreInstance();
  const path = BACKUP_DOC_PATH(uid);
  const snap = await getDoc(doc(db, path[0], path[1], path[2], path[3]));
  if (!snap.exists()) throw new Error('No backup found in the cloud.');
  const data = snap.data() as { payload: ExportPayload };
  const p = data.payload;

  // Apply payload to each store. Zustand's `setState` triggers persist
  // middleware which writes through to AsyncStorage.
  useSettings.setState({
    hapticsEnabled: p.settings.hapticsEnabled,
    units: p.settings.units,
  });
  // Profile was added in schema v2; older backups may not have it.
  if (p.profile) {
    useProfile.setState({ profile: p.profile });
  }
  useSession.setState({
    active: p.session.active,
    history: p.session.history,
  });
  useWorkoutBuilder.setState({ draft: p.workoutBuilder.draft });
  usePrograms.setState({ activeProgramId: p.programs.activeProgramId });
  useBody.setState({
    checkins: p.body.checkins,
    measurements: p.body.measurements,
    mobility: p.body.mobility,
  });
  useCardio.setState({ sessions: p.cardio.sessions });
  useCoach.setState({ threads: p.coach.threads });

  return p;
}
