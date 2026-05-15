import { runAgent } from '@/lib/agent/runner';
import {
  PLATEAU_REPORT_JSON_SCHEMA,
  PlateauReportSchema,
  type PlateauReport,
} from '@/lib/agent/schemas';
import type { CompletedSession } from '@/lib/store/session';
import { estimated1RM } from '@/lib/analytics/exercise';

/**
 * Plateau breaker agent.
 *
 * Examines the last ~6 weeks of training history for stalls in estimated
 * 1RM trajectories. Returns a typed diagnosis + recommendation.
 *
 * Lives separately from the chat coach so we can present it as a one-tap
 * "check my plateau" action.
 */

type SessionSummary = {
  exerciseRef: string;
  /** Per-session top-set 1RM trajectory in chronological order. */
  oneRmTrajectory: { date: string; oneRmKg: number }[];
};

/**
 * Reduce sessions to a compact per-exercise trajectory. Caps each exercise
 * at the most recent 8 sessions to keep token usage tight.
 */
function buildTrajectories(sessions: CompletedSession[]): SessionSummary[] {
  const byExercise = new Map<string, { date: string; oneRmKg: number }[]>();
  // Chronological order
  const ordered = [...sessions].sort((a, b) => a.completedAt - b.completedAt);
  for (const s of ordered) {
    const day = new Date(s.completedAt).toISOString().slice(0, 10);
    for (const ex of s.loggedExercises) {
      let topSet = ex.sets[0];
      for (const set of ex.sets) {
        if (set.weightKg > (topSet?.weightKg ?? 0)) topSet = set;
      }
      if (!topSet || topSet.weightKg <= 0) continue;
      const oneRmKg = Math.round(estimated1RM(topSet) * 10) / 10;
      if (oneRmKg <= 0) continue;
      const arr = byExercise.get(ex.exerciseRef) ?? [];
      arr.push({ date: day, oneRmKg });
      byExercise.set(ex.exerciseRef, arr);
    }
  }
  return Array.from(byExercise.entries())
    // Drop exercises with too little data to spot a stall.
    .filter(([_, traj]) => traj.length >= 3)
    .map(([exerciseRef, traj]) => ({
      exerciseRef,
      oneRmTrajectory: traj.slice(-8),
    }));
}

export async function detectPlateau(sessions: CompletedSession[]) {
  const trajectories = buildTrajectories(sessions);

  if (trajectories.length === 0) {
    // Skip the API call when there's nothing to analyze.
    return {
      ok: true as const,
      value: {
        isPlateaued: false,
        analysis:
          'Not enough session history yet to spot a stall. Log a few more weeks and try again.',
        stalledExercises: [],
        recommendation: 'continue' as const,
        actionPlan: ['Keep training. Run plateau check again after 2-3 more sessions per lift.'],
        confidence: 'low' as const,
      } satisfies PlateauReport,
      rawJson: '',
    };
  }

  // Format the trajectory data compactly.
  const trajectoryBlock = trajectories
    .map((t) => {
      const points = t.oneRmTrajectory
        .map((p) => `(${p.date}: ${p.oneRmKg}kg)`)
        .join(' ');
      return `- ${t.exerciseRef}: ${points}`;
    })
    .join('\n');

  const prompt = `Analyze the athlete's estimated 1RM trajectory for each lift below.

Identify stalls — defined as 3+ consecutive sessions with no improvement,
or a clear regression. Note any lift that's plateaued and prescribe the
most appropriate intervention from this list:

- continue: trajectory is healthy, no change needed
- deload: drop intensity ~20% for one week, then resume
- variation-swap: swap to a closely-related variation (e.g. front squat ↔ back squat)
  for 2-3 weeks before returning
- volume-cut: too much weekly volume on this lift; cut sets by ~30%
- volume-add: not enough volume to drive progress; add 1-2 sets
- rest-week: full rest week — the whole program needs recovery

Be specific and concise. The actionPlan should be 2-4 short, concrete
bullet points the athlete can do this week.

# Per-exercise 1RM trajectories (chronological)

${trajectoryBlock}

# Output

JSON object matching this schema:
${JSON.stringify(PLATEAU_REPORT_JSON_SCHEMA, null, 2)}`;

  return runAgent<PlateauReport>({
    prompt,
    responseSchema: PLATEAU_REPORT_JSON_SCHEMA,
    zodSchema: PlateauReportSchema,
  });
}
