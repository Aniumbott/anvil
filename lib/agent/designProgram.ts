import { runAgent } from '@/lib/agent/runner';
import {
  GENERATED_PROGRAM_JSON_SCHEMA,
  GeneratedProgramSchema,
  type GeneratedProgram,
} from '@/lib/agent/schemas';
import type { Equipment, Program, ProgramGoal } from '@/lib/types';
import { allExercises } from '@/lib/exerciseDb';

/**
 * Program designer agent.
 *
 * Inputs: user-stated goal + constraints + equipment.
 * Output: a complete multi-workout Program (built in our Program shape)
 * grounded in the athlete's profile (height/age/gender from buildAthleteContext)
 * and constrained to exercises that exist in our seeded library.
 *
 * Returns the result wrapped in RunAgentResult. The caller previews + accepts
 * before persisting via usePrograms.addSavedProgram().
 */

export type DesignProgramInput = {
  goal: ProgramGoal | 'general';
  daysPerWeek: 3 | 4 | 5 | 6;
  sessionMinutes: number;
  equipment: Equipment[];
  experience: 'novice' | 'intermediate' | 'advanced';
  /** Optional free-form user notes (e.g. "focus on shoulders", "deadlift weak"). */
  notes?: string;
};

/** Build the exerciseRef whitelist Gemini must choose from. Restricted to
 *  the user's equipment so we don't get suggestions for unavailable kit. */
function buildExerciseWhitelist(equipment: Equipment[]): string {
  const all = allExercises();
  const filtered = all.filter((e) => e.equipment.some((eq) => equipment.includes(eq)));
  // Compact representation: id : Name : equipment : primary
  return filtered
    .slice(0, 300) // cap to keep token budget reasonable
    .map((e) => `${e.id} : ${e.name} : ${e.equipment.join(',')} : ${e.primaryMuscles[0] ?? '—'}`)
    .join('\n');
}

export async function designProgram(input: DesignProgramInput) {
  const whitelist = buildExerciseWhitelist(input.equipment);

  const prompt = `Design a training program for this athlete based on their goals and equipment.

# Request
- Goal: ${input.goal}
- Days/week: ${input.daysPerWeek}
- Session length: ${input.sessionMinutes} minutes
- Equipment available: ${input.equipment.join(', ')}
- Experience: ${input.experience}
${input.notes ? `- Notes: ${input.notes}` : ''}

# Constraints

1. The program MUST have exactly ${input.daysPerWeek} workouts.
2. Every \`exerciseRef\` MUST be chosen from the whitelist below. Use the
   exact id string (left of the first colon). Do NOT invent new ids.
3. Sets per exercise: 3-5 typically. Reps: 5-12 for hypertrophy, 3-6 for
   strength, 12-20 for endurance/conditioning.
4. Order workouts intelligently for recovery (don't put 'push' and 'push'
   adjacent if days/week ≥ 4).
5. \`loadHint\` should reference RPE (e.g. "RPE 8") or % of 1RM. Don't use
   absolute kg — the personalization layer adds those from history.
6. Pick a clear, descriptive program name and one-line description.
7. id values should be slug-style (lowercase, dashes).

# Exercise whitelist
(format: id : Name : equipment : primary muscle)

${whitelist}

# Output

JSON object matching this schema:
${JSON.stringify(GENERATED_PROGRAM_JSON_SCHEMA, null, 2)}`;

  return runAgent<GeneratedProgram>({
    prompt,
    responseSchema: GENERATED_PROGRAM_JSON_SCHEMA,
    zodSchema: GeneratedProgramSchema,
  });
}

/** Convert the model output into the same Program shape used by built-in templates. */
export function generatedProgramToProgram(
  g: GeneratedProgram,
  author = 'AI Coach',
): Program {
  return {
    id: g.id,
    name: g.name,
    description: g.description,
    author,
    daysPerWeek: g.daysPerWeek,
    level: g.level,
    goals: g.goals,
    equipment: g.equipment as Equipment[],
    workouts: g.workouts.map((w) => ({
      id: w.id,
      dayLabel: w.dayLabel,
      name: w.name,
      exercises: w.exercises,
    })),
  };
}
