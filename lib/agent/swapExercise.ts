import { runAgent } from '@/lib/agent/runner';
import {
  EXERCISE_SWAP_JSON_SCHEMA,
  ExerciseSwapSchema,
  type ExerciseSwap,
} from '@/lib/agent/schemas';
import { allExercises, getExercise } from '@/lib/exerciseDb';
import type { Equipment } from '@/lib/types';

/**
 * In-session exercise swap.
 *
 * Given the current exercise + the user's reason for swapping + available
 * equipment, return 3 alternatives ranked by suitability with a one-line
 * "why" each. The user picks one in the swap sheet.
 */

export type SwapInput = {
  exerciseRef: string;
  /** User-stated reason: "shoulder hurts", "no rack today", "bored", etc. */
  reason: string;
  equipment: Equipment[];
};

export async function swapExercise(input: SwapInput) {
  const current = getExercise(input.exerciseRef);
  if (!current) {
    return {
      ok: false as const,
      error: {
        kind: 'validation' as const,
        details: `Unknown exercise: ${input.exerciseRef}`,
      },
    };
  }

  // Whitelist of substitutes: exercises that train the same primary muscles,
  // use available equipment, and aren't the same exercise.
  const all = allExercises();
  const primary = new Set(current.primaryMuscles);
  const candidates = all
    .filter(
      (e) =>
        e.id !== current.id &&
        e.equipment.some((eq) => input.equipment.includes(eq)) &&
        e.primaryMuscles.some((m) => primary.has(m)),
    )
    .slice(0, 60);

  const whitelist = candidates
    .map((e) => `${e.id} : ${e.name} : ${e.equipment.join(',')} : ${e.primaryMuscles.join(',')}`)
    .join('\n');

  const prompt = `Pick 3 substitutes for the current exercise based on the athlete's reason
and available equipment. Output 3 ids (in order from best to worst fit) plus a one-line
"why" each. The athlete is mid-workout; bias toward exercises they can do RIGHT NOW.

# Current exercise
${current.name} (id: ${current.id})
Primary muscles: ${current.primaryMuscles.join(', ')}
Equipment: ${current.equipment.join(', ')}

# Reason for swap
${input.reason || '(not specified)'}

# Available equipment
${input.equipment.join(', ')}

# Substitute whitelist (you MUST choose 3 from this list, by their id)
(format: id : Name : equipment : primary muscles)

${whitelist}

# Output

JSON matching:
${JSON.stringify(EXERCISE_SWAP_JSON_SCHEMA, null, 2)}

Rules:
- Exactly 3 swaps.
- Use the exact id string from the whitelist for exerciseRef.
- Each reason ≤ 80 chars, no fluff.
- If the reason mentions pain or injury, prefer exercises that DON'T train
  the offending pattern (e.g. shoulder pain → no pressing).`;

  return runAgent<ExerciseSwap>({
    prompt,
    responseSchema: EXERCISE_SWAP_JSON_SCHEMA,
    zodSchema: ExerciseSwapSchema,
  });
}
