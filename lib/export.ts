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
 * Build a single JSON blob that contains every piece of user data Anvil
 * stores locally. Used by /export and cloud backup. The schema version
 * increments when any store shape changes.
 *
 * v3 (2026-05): added savedPrograms (was only activeProgramId), custom
 *               exercises, custom mobility routines, achievements. Without
 *               these, restoring a backup would silently nuke the user's
 *               AI-generated programs, hand-rolled exercises, mobility
 *               routines, and unlocked milestones.
 */
export const SCHEMA_VERSION = 3;

export type ExportPayload = {
  exportedAt: string;
  schemaVersion: number;
  settings: ReturnType<typeof useSettings.getState>;
  profile: ReturnType<typeof useProfile.getState>['profile'];
  session: {
    active: ReturnType<typeof useSession.getState>['active'];
    history: ReturnType<typeof useSession.getState>['history'];
  };
  workoutBuilder: { draft: ReturnType<typeof useWorkoutBuilder.getState>['draft'] };
  programs: {
    activeProgramId: ReturnType<typeof usePrograms.getState>['activeProgramId'];
    /** v3+: user-authored / AI-generated programs. */
    savedPrograms: ReturnType<typeof usePrograms.getState>['savedPrograms'];
  };
  body: {
    checkins: ReturnType<typeof useBody.getState>['checkins'];
    measurements: ReturnType<typeof useBody.getState>['measurements'];
    mobility: ReturnType<typeof useBody.getState>['mobility'];
  };
  cardio: { sessions: ReturnType<typeof useCardio.getState>['sessions'] };
  coach: { threads: ReturnType<typeof useCoach.getState>['threads'] };
  /** v3+: user-added exercise library entries. */
  customExercises: ReturnType<typeof useCustomExercises.getState>['exercises'];
  /** v3+: user-authored mobility routines. */
  customMobility: ReturnType<typeof useCustomMobility.getState>['routines'];
  /** v3+: unlocked milestone ids + timestamps. */
  achievements: ReturnType<typeof useAchievements.getState>['unlocked'];
};

export function buildExport(): ExportPayload {
  const settings = useSettings.getState();
  const profile = useProfile.getState();
  const session = useSession.getState();
  const builder = useWorkoutBuilder.getState();
  const programs = usePrograms.getState();
  const body = useBody.getState();
  const cardio = useCardio.getState();
  const coach = useCoach.getState();
  const customExercises = useCustomExercises.getState();
  const customMobility = useCustomMobility.getState();
  const achievements = useAchievements.getState();

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
    settings,
    profile: profile.profile,
    session: { active: session.active, history: session.history },
    workoutBuilder: { draft: builder.draft },
    programs: {
      activeProgramId: programs.activeProgramId,
      savedPrograms: programs.savedPrograms,
    },
    body: {
      checkins: body.checkins,
      measurements: body.measurements,
      mobility: body.mobility,
    },
    cardio: { sessions: cardio.sessions },
    coach: { threads: coach.threads },
    customExercises: customExercises.exercises,
    customMobility: customMobility.routines,
    achievements: achievements.unlocked,
  };
}

export function exportToJsonString(): string {
  return JSON.stringify(buildExport(), null, 2);
}

/** Rough byte size for the export — useful for the export screen to show. */
export function exportSizeBytes(): number {
  return new Blob([exportToJsonString()]).size;
}
