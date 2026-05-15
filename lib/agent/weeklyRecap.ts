import { generate, MissingGeminiKeyError } from '@/lib/gemini';
import { COACH_SYSTEM_PROMPT } from '@/lib/prompts/coach';
import { buildAthleteContext } from '@/lib/agent/context';
import { buildWeeklyRecapPrompt } from '@/lib/prompts/coach';
import { useSession } from '@/lib/store/session';
import { weeklyVolume } from '@/lib/analytics';
import type { AgentError } from '@/lib/agent/types';

/**
 * Weekly recap generator. Free-form narrative — no JSON schema.
 *
 * Pulls the last 7 days of completed sessions, computes summary stats,
 * runs them through Gemini with the recap prompt + athlete context, and
 * returns the narrative string.
 */

export type RecapStats = {
  weekStartIso: string;
  weekEndIso: string;
  sessionsCompleted: number;
  sessionsPlanned: number;
  totalVolumeKg: number;
  deltaVsPriorWeekPct: number;
  topMuscle: string;
  avgRpe: string;
  prList: string;
};

export function computeWeekStats(): RecapStats {
  const history = useSession.getState().history;
  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setHours(0, 0, 0, 0);
  const weekStart = new Date(weekEnd);
  weekStart.setDate(weekEnd.getDate() - 7);

  const thisWeek = history.filter((s) => s.completedAt >= weekStart.getTime() && s.completedAt < weekEnd.getTime());
  const totalVolumeKg = Math.round(thisWeek.reduce((sum, s) => sum + s.totalVolumeKg, 0));

  const weekly = weeklyVolume(history, 2); // [prior, current]
  const prior = weekly[0]?.volumeKg ?? 0;
  const deltaVsPriorWeekPct = prior > 0 ? Math.round(((totalVolumeKg - prior) / prior) * 100) : 0;

  // Top muscle: aggregate volume by primary muscle for thisWeek
  const muscleVol: Record<string, number> = {};
  for (const s of thisWeek) {
    for (const ex of s.loggedExercises) {
      for (const set of ex.sets) {
        muscleVol[ex.exerciseRef] = (muscleVol[ex.exerciseRef] ?? 0) + set.reps * set.weightKg;
      }
    }
  }
  const topRef = Object.entries(muscleVol).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'none';

  const allRpe = thisWeek.flatMap((s) =>
    s.loggedExercises.flatMap((ex) => ex.sets.flatMap((set) => (set.rpe !== undefined ? [set.rpe] : []))),
  );
  const avgRpe = allRpe.length > 0 ? (allRpe.reduce((a, b) => a + b, 0) / allRpe.length).toFixed(1) : '—';

  const prsThisWeek = thisWeek.flatMap((s) =>
    s.loggedExercises.flatMap((ex) =>
      ex.sets.filter((set) => set.isPr).map((set) => `${ex.exerciseRef} (${set.reps}RM @ ${set.weightKg}kg)`),
    ),
  );

  return {
    weekStartIso: weekStart.toISOString(),
    weekEndIso: weekEnd.toISOString(),
    sessionsCompleted: thisWeek.length,
    sessionsPlanned: thisWeek.length, // plan tracking comes later
    totalVolumeKg,
    deltaVsPriorWeekPct,
    topMuscle: topRef,
    avgRpe,
    prList: prsThisWeek.join(', '),
  };
}

export type RecapResult =
  | { ok: true; narrative: string; stats: RecapStats }
  | { ok: false; error: AgentError; stats: RecapStats };

export async function generateWeeklyRecap(): Promise<RecapResult> {
  const stats = computeWeekStats();

  const weekly = weeklyVolume(useSession.getState().history, 4);
  const weeklyVolumeChart = weekly.map((w) => `${w.weekLabel}=${w.volumeKg}`).join(' · ');

  const prompt = buildWeeklyRecapPrompt({
    sessionsCompleted: stats.sessionsCompleted,
    sessionsPlanned: stats.sessionsPlanned,
    totalVolumeKg: stats.totalVolumeKg,
    deltaVsPriorWeek: stats.deltaVsPriorWeekPct,
    topMuscle: stats.topMuscle,
    prList: stats.prList,
    avgRpe: stats.avgRpe,
    weeklyVolumeChart,
  });

  const fullPrompt = `${buildAthleteContext()}\n\n${prompt}`;

  try {
    const narrative = await generate(`${COACH_SYSTEM_PROMPT}\n\n${fullPrompt}`);
    return { ok: true, narrative: narrative.trim(), stats };
  } catch (e) {
    if (e instanceof MissingGeminiKeyError) {
      return { ok: false, error: { kind: 'missing-key' }, stats };
    }
    if (e instanceof Error) {
      if (/quota|rate|429/i.test(e.message)) {
        return { ok: false, error: { kind: 'rate-limit' }, stats };
      }
      return { ok: false, error: { kind: 'network', details: e.message }, stats };
    }
    return { ok: false, error: { kind: 'unknown', details: 'Recap failed.' }, stats };
  }
}
