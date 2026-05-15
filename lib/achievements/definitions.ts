import type { CompletedSession } from '@/lib/store/session';
import type { BodyState } from '@/lib/store/body';
import type { Profile } from '@/lib/store/profile';

/**
 * Achievement definitions.
 *
 * Each achievement is a pure-function predicate over the relevant stores.
 * `lib/achievements/detect.ts` runs them all on relevant state changes
 * and writes newly-unlocked ids to `lib/store/achievements.ts`.
 *
 * Keep ids stable — they're persisted. Renaming an id breaks user data.
 */

export type AchievementContext = {
  sessions: CompletedSession[];
  customExerciseCount: number;
  profile: Profile;
  body: BodyState;
  isCloudLinked: boolean;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  /** Returns true once the user has unlocked it. */
  predicate: (ctx: AchievementContext) => boolean;
};

function latestBodyweightKg(body: BodyState): number | undefined {
  const days = Object.keys(body.checkins).sort();
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const dayKey = days[i];
    if (!dayKey) continue;
    const day = body.checkins[dayKey];
    if (day?.bodyweightKg !== undefined) return day.bodyweightKg;
  }
  return undefined;
}

function bestSquatKg(sessions: CompletedSession[]): number {
  let best = 0;
  for (const s of sessions) {
    for (const ex of s.loggedExercises) {
      if (!/squat/i.test(ex.exerciseRef)) continue;
      for (const set of ex.sets) {
        if (set.weightKg > best) best = set.weightKg;
      }
    }
  }
  return best;
}

function bestDeadliftKg(sessions: CompletedSession[]): number {
  let best = 0;
  for (const s of sessions) {
    for (const ex of s.loggedExercises) {
      if (!/deadlift|dead-lift|conventional-deadlift/i.test(ex.exerciseRef)) continue;
      for (const set of ex.sets) {
        if (set.weightKg > best) best = set.weightKg;
      }
    }
  }
  return best;
}

function bestBenchKg(sessions: CompletedSession[]): number {
  let best = 0;
  for (const s of sessions) {
    for (const ex of s.loggedExercises) {
      if (!/bench-press|bench/i.test(ex.exerciseRef)) continue;
      for (const set of ex.sets) {
        if (set.weightKg > best) best = set.weightKg;
      }
    }
  }
  return best;
}

function totalSetsLogged(sessions: CompletedSession[]): number {
  let count = 0;
  for (const s of sessions) {
    for (const ex of s.loggedExercises) {
      count += ex.sets.length;
    }
  }
  return count;
}

function totalPrs(sessions: CompletedSession[]): number {
  let count = 0;
  for (const s of sessions) {
    for (const ex of s.loggedExercises) {
      for (const set of ex.sets) {
        if (set.isPr) count += 1;
      }
    }
  }
  return count;
}

function isProfileComplete(profile: Profile): boolean {
  return Boolean(
    profile.displayName &&
      profile.gender &&
      profile.heightCm &&
      profile.dob &&
      profile.trainingYears !== undefined,
  );
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-set',
    title: 'First set',
    description: 'Logged your very first set. Welcome to the iron.',
    predicate: ({ sessions }) => totalSetsLogged(sessions) >= 1,
  },
  {
    id: 'first-session',
    title: 'First session',
    description: 'Finished a complete workout.',
    predicate: ({ sessions }) => sessions.some((s) => s.completedAt),
  },
  {
    id: 'first-pr',
    title: 'First PR',
    description: 'Hit a personal record for the first time.',
    predicate: ({ sessions }) => totalPrs(sessions) >= 1,
  },
  {
    id: 'ten-sessions',
    title: '10 sessions',
    description: 'Logged 10 complete sessions.',
    predicate: ({ sessions }) =>
      sessions.filter((s) => s.completedAt).length >= 10,
  },
  {
    id: 'fifty-sessions',
    title: '50 sessions',
    description: 'Half a hundred sessions in the books.',
    predicate: ({ sessions }) =>
      sessions.filter((s) => s.completedAt).length >= 50,
  },
  {
    id: 'hundred-sessions',
    title: '100 sessions',
    description: 'A century of training.',
    predicate: ({ sessions }) =>
      sessions.filter((s) => s.completedAt).length >= 100,
  },
  {
    id: 'squat-100kg',
    title: 'Plate-and-a-quarter squat',
    description: 'Squatted 100 kg (≈ 220 lb).',
    predicate: ({ sessions }) => bestSquatKg(sessions) >= 100,
  },
  {
    id: 'deadlift-2x-bw',
    title: '2× bodyweight deadlift',
    description: 'Deadlifted twice your bodyweight.',
    predicate: ({ sessions, body }) => {
      const bw = latestBodyweightKg(body);
      if (!bw) return false;
      return bestDeadliftKg(sessions) >= bw * 2;
    },
  },
  {
    id: 'bench-bodyweight',
    title: 'Bench at bodyweight',
    description: 'Benched a load equal to your bodyweight.',
    predicate: ({ sessions, body }) => {
      const bw = latestBodyweightKg(body);
      if (!bw) return false;
      return bestBenchKg(sessions) >= bw;
    },
  },
  {
    id: 'first-custom-exercise',
    title: 'Make it your own',
    description: 'Added your first custom exercise.',
    predicate: ({ customExerciseCount }) => customExerciseCount >= 1,
  },
  {
    id: 'profile-complete',
    title: 'Profile complete',
    description: 'Filled out every profile field.',
    predicate: ({ profile }) => isProfileComplete(profile),
  },
  {
    id: 'cloud-linked',
    title: 'Cloud-linked',
    description: 'Connected a Google account for cloud backup.',
    predicate: ({ isCloudLinked }) => isCloudLinked,
  },
];

export const ACHIEVEMENT_BY_ID: Record<string, Achievement> = ACHIEVEMENTS.reduce(
  (acc, a) => {
    acc[a.id] = a;
    return acc;
  },
  {} as Record<string, Achievement>,
);
