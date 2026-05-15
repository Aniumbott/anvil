import { runOnboardingAgent } from '@/lib/agent/onboardingRunner';
import {
  GENERATED_PROGRAM_JSON_SCHEMA,
  GeneratedProgramSchema,
  type GeneratedProgram,
} from '@/lib/agent/schemas';
import type { Equipment, Program, ProgramGoal } from '@/lib/types';
import { allExercises } from '@/lib/exerciseDb';

/**
 * Onboarding starter-program generator.
 *
 * Same shape as `designProgram` but routed through the shared onboarding
 * key. Inputs come from the multi-step onboarding form; output is a
 * complete Program ready to activate.
 */

export type OnboardingProgramInput = {
  goal: ProgramGoal | 'general';
  daysPerWeek: 3 | 4 | 5 | 6;
  sessionMinutes: number;
  equipment: Equipment[];
  experience: 'novice' | 'intermediate' | 'advanced';
  /** Athlete summary the AI should ground in. */
  athlete: {
    sex?: 'male' | 'female' | 'other';
    age?: number;
    heightCm?: number;
    weightKg?: number;
    injuries?: string[];
    notes?: string;
  };
};

function buildExerciseWhitelist(equipment: Equipment[]): string {
  const all = allExercises();
  const filtered = all.filter((e) => e.equipment.some((eq) => equipment.includes(eq)));
  return filtered
    .slice(0, 300)
    .map((e) => `${e.id} : ${e.name} : ${e.equipment.join(',')} : ${e.primaryMuscles[0] ?? '—'}`)
    .join('\n');
}

export async function designOnboardingProgram(input: OnboardingProgramInput) {
  const whitelist = buildExerciseWhitelist(input.equipment);

  const athleteLines = [
    input.athlete.sex ? `- Sex: ${input.athlete.sex}` : '',
    input.athlete.age !== undefined ? `- Age: ${input.athlete.age}` : '',
    input.athlete.heightCm !== undefined ? `- Height: ${input.athlete.heightCm} cm` : '',
    input.athlete.weightKg !== undefined ? `- Weight: ${input.athlete.weightKg} kg` : '',
    input.athlete.injuries && input.athlete.injuries.length > 0
      ? `- Injuries / sensitivities: ${input.athlete.injuries.join(', ')}`
      : '',
    input.athlete.notes ? `- Notes: ${input.athlete.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = `Design a STARTER training program for a new Anvil user based on their onboarding answers.

# Athlete

${athleteLines || '- (no profile data provided)'}

# Request

- Goal: ${input.goal}
- Days/week: ${input.daysPerWeek}
- Session length: ${input.sessionMinutes} minutes
- Equipment available: ${input.equipment.join(', ')}
- Experience: ${input.experience}

# Constraints

1. The program MUST have exactly ${input.daysPerWeek} workouts.
2. Every \`exerciseRef\` MUST come from the whitelist below (use the exact id).
3. Sets per exercise: 3-5. Reps: 5-12 for hypertrophy, 3-6 for strength,
   12-20 for endurance.
4. Order workouts for recovery — don't put 'push' adjacent to 'push' on
   4+ day splits.
5. \`loadHint\` should be RPE or %1RM, NEVER absolute weight.
6. Pick a clear, descriptive program name + one-line description.
7. id values should be slug-style (lowercase, dashes).
8. If the athlete mentioned an injury, AVOID exercises that obviously
   stress that region. Pick alternatives from the whitelist.
9. This is a STARTER program — pick lifts the user can clearly identify
   from the list, keep complexity modest.

# Exercise whitelist
(format: id : Name : equipment : primary muscle)

${whitelist}

# Output

JSON object matching this schema:
${JSON.stringify(GENERATED_PROGRAM_JSON_SCHEMA, null, 2)}`;

  return runOnboardingAgent<GeneratedProgram>({
    prompt,
    responseSchema: GENERATED_PROGRAM_JSON_SCHEMA,
    zodSchema: GeneratedProgramSchema,
  });
}

export function generatedProgramToProgram(
  g: GeneratedProgram,
  author = 'AI Coach (onboarding)',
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
