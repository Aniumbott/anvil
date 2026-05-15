import { z } from 'zod';

/**
 * Zod schemas for every agent output. The same shapes are mirrored as Gemini
 * `responseSchema` JSON below so the model emits compatible JSON. After
 * generation we re-validate with Zod before consuming.
 */

// ─── Program designer ─────────────────────────────────────────────

export const ProgramExerciseSchema = z.object({
  exerciseRef: z.string(),
  sets: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(100),
  loadHint: z.string().optional(),
  notes: z.string().optional(),
});

export const ProgramWorkoutSchema = z.object({
  id: z.string(),
  dayLabel: z.string(),
  name: z.string(),
  exercises: z.array(ProgramExerciseSchema).min(1).max(15),
});

export const GeneratedProgramSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  daysPerWeek: z.number().int().min(1).max(7),
  level: z.enum(['novice', 'intermediate', 'advanced']),
  goals: z.array(z.enum(['strength', 'hypertrophy', 'conditioning', 'general'])).min(1),
  equipment: z.array(z.string()).min(1),
  workouts: z.array(ProgramWorkoutSchema).min(1).max(7),
});

export type GeneratedProgram = z.infer<typeof GeneratedProgramSchema>;

/** JSON schema string for Gemini's responseSchema config. */
export const GENERATED_PROGRAM_JSON_SCHEMA = {
  type: 'object',
  required: ['id', 'name', 'description', 'daysPerWeek', 'level', 'goals', 'equipment', 'workouts'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    description: { type: 'string' },
    daysPerWeek: { type: 'integer', minimum: 1, maximum: 7 },
    level: { type: 'string', enum: ['novice', 'intermediate', 'advanced'] },
    goals: {
      type: 'array',
      items: { type: 'string', enum: ['strength', 'hypertrophy', 'conditioning', 'general'] },
    },
    equipment: { type: 'array', items: { type: 'string' } },
    workouts: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'dayLabel', 'name', 'exercises'],
        properties: {
          id: { type: 'string' },
          dayLabel: { type: 'string' },
          name: { type: 'string' },
          exercises: {
            type: 'array',
            items: {
              type: 'object',
              required: ['exerciseRef', 'sets', 'reps'],
              properties: {
                exerciseRef: { type: 'string' },
                sets: { type: 'integer' },
                reps: { type: 'integer' },
                loadHint: { type: 'string' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
} as const;

// ─── Exercise swap ────────────────────────────────────────────────

export const ExerciseSwapSchema = z.object({
  swaps: z
    .array(
      z.object({
        exerciseRef: z.string(),
        reason: z.string(),
      }),
    )
    .min(1)
    .max(5),
});

export type ExerciseSwap = z.infer<typeof ExerciseSwapSchema>;

export const EXERCISE_SWAP_JSON_SCHEMA = {
  type: 'object',
  required: ['swaps'],
  properties: {
    swaps: {
      type: 'array',
      items: {
        type: 'object',
        required: ['exerciseRef', 'reason'],
        properties: {
          exerciseRef: { type: 'string' },
          reason: { type: 'string' },
        },
      },
    },
  },
} as const;
