import { useProfile, ageFromDob } from '@/lib/store/profile';
import { useBody } from '@/lib/store/body';
import { useSession } from '@/lib/store/session';
import { useSettings } from '@/lib/settings';
import { usePrograms } from '@/lib/store/programs';
import { getProgramById as getProgram } from '@/lib/repo/library';
import { derivePrs } from '@/lib/analytics';

/**
 * Thrown by buildAthleteContext when one of the source stores hasn't
 * finished rehydrating from AsyncStorage yet. Without this guard, the AI
 * gets a context built from empty defaults (no profile, no history, no
 * PRs) and confidently produces wrong personalized output.
 */
export class ContextNotReadyError extends Error {
  constructor(missing: string[]) {
    super(`Athlete context not ready (still hydrating: ${missing.join(', ')}).`);
    this.name = 'ContextNotReadyError';
  }
}

/** Lightweight check used by callers that want to gate UI before invoking. */
export function isAthleteContextReady(): boolean {
  return (
    useProfile.getState()._hasHydrated &&
    useBody.getState()._hasHydrated &&
    useSession.getState()._hasHydrated &&
    usePrograms.getState()._hasHydrated
  );
}

/**
 * Compact, AI-consumable summary of the athlete and their current state.
 *
 * Injected into every Coach call so the model can ground responses in the
 * user's actual body and history. Lives outside the system prompt (which
 * stays static and cache-friendly) — appended to the user message.
 *
 * Privacy: nothing here leaves the device except through the Gemini call.
 * The user can disable any field by leaving the profile blank.
 */
export function buildAthleteContext(): string {
  const profileState = useProfile.getState();
  const bodyState = useBody.getState();
  const sessionState = useSession.getState();
  const programsState = usePrograms.getState();

  const missing: string[] = [];
  if (!profileState._hasHydrated) missing.push('profile');
  if (!bodyState._hasHydrated) missing.push('body');
  if (!sessionState._hasHydrated) missing.push('session');
  if (!programsState._hasHydrated) missing.push('programs');
  if (missing.length > 0) throw new ContextNotReadyError(missing);

  const profile = profileState.profile;
  const checkins = bodyState.checkins;
  const history = sessionState.history;
  const settings = useSettings.getState();
  const activeProgramId = programsState.activeProgramId;
  const activeProgram = activeProgramId ? getProgram(activeProgramId) : undefined;

  // Most-recent bodyweight from check-ins
  const recentBw = (() => {
    const dates = Object.keys(checkins).sort().reverse();
    for (const d of dates) {
      const c = checkins[d];
      if (c?.bodyweightKg !== undefined) return c.bodyweightKg;
    }
    return undefined;
  })();

  // Top 5 PRs for context
  const prs = derivePrs(history).slice(0, 5);

  const age = ageFromDob(profile.dob);
  const recentSessionCount = history.filter(
    (s) => Date.now() - s.completedAt < 28 * 24 * 60 * 60 * 1000,
  ).length;

  const lines: string[] = ['# ATHLETE CONTEXT (private; do not echo back)'];
  lines.push(`- Gender: ${profile.gender ?? 'unspecified'}`);
  lines.push(`- Age: ${age !== undefined ? `${age} years` : 'unspecified'}`);
  lines.push(
    `- Height: ${profile.heightCm !== undefined ? `${profile.heightCm} cm` : 'unspecified'}`,
  );
  lines.push(`- Bodyweight: ${recentBw !== undefined ? `${recentBw} kg` : 'unspecified'}`);
  lines.push(
    `- Training experience: ${
      profile.trainingYears !== undefined ? `${profile.trainingYears} years` : 'unspecified'
    }`,
  );
  if (profile.injuries && profile.injuries.length > 0) {
    lines.push(`- Known injuries / sensitivities: ${profile.injuries.join(', ')}`);
  } else {
    lines.push('- Known injuries / sensitivities: none reported');
  }
  if (profile.notes) {
    lines.push(`- Athlete notes: ${profile.notes}`);
  }
  if (profile.ethnicity) {
    lines.push(`- Ethnicity: ${profile.ethnicity}`);
  }
  lines.push(
    `- Units: weight in ${settings.units.weight}, distance in ${settings.units.distance}`,
  );
  lines.push(`- Active program: ${activeProgram?.name ?? 'none'}`);
  lines.push(`- Sessions in last 28 days: ${recentSessionCount}`);

  if (prs.length > 0) {
    lines.push('- Recent PRs:');
    for (const pr of prs) {
      lines.push(`    - ${pr.exerciseRef} ${pr.reps}RM @ ${pr.weightKg} ${settings.units.weight}`);
    }
  } else {
    lines.push('- Recent PRs: none on record yet');
  }

  return lines.join('\n');
}
