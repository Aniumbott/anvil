import type { Program } from '@/lib/types';
import { usePrograms } from '@/lib/store/programs';

/**
 * Six baked-in training programs. Each uses exercise refs from the seed
 * library in `data/exercises.ts`.
 *
 * Sources are classic programming references (Wendler 5/3/1, Reddit r/Fitness
 * BWF, Mark Rippetoe SS, Greyskull LP). Adaptations are minimal; the
 * scheme is preserved.
 */

export const PROGRAMS: Program[] = [
  // ── 1. PPL Classic ───────────────────────────────────────────────
  {
    id: 'ppl-classic',
    name: 'Push · Pull · Legs',
    description:
      'Six-day hypertrophy split. Push/Pull/Legs rotating with one rest. High volume across full body each week.',
    author: 'r/Fitness wiki',
    daysPerWeek: 6,
    level: 'intermediate',
    goals: ['hypertrophy', 'strength'],
    equipment: ['barbell', 'dumbbells', 'cables'],
    workouts: [
      {
        id: 'ppl-push',
        dayLabel: 'Push',
        name: 'Push Day · chest, shoulders, triceps',
        exercises: [
          { exerciseRef: 'barbell-bench-press', sets: 4, reps: 6, loadHint: 'RPE 8' },
          { exerciseRef: 'overhead-press', sets: 3, reps: 8, loadHint: 'RPE 8' },
          { exerciseRef: 'incline-dumbbell-press', sets: 3, reps: 10 },
          { exerciseRef: 'lateral-raise', sets: 3, reps: 15 },
          { exerciseRef: 'tricep-pushdown', sets: 3, reps: 12 },
        ],
      },
      {
        id: 'ppl-pull',
        dayLabel: 'Pull',
        name: 'Pull Day · back, biceps',
        exercises: [
          { exerciseRef: 'conventional-deadlift', sets: 3, reps: 5, loadHint: 'RPE 8' },
          { exerciseRef: 'pull-up', sets: 4, reps: 8, loadHint: 'bodyweight' },
          { exerciseRef: 'barbell-row', sets: 3, reps: 8 },
          { exerciseRef: 'seated-cable-row', sets: 3, reps: 12 },
          { exerciseRef: 'face-pull', sets: 3, reps: 15 },
          { exerciseRef: 'barbell-curl', sets: 3, reps: 10 },
        ],
      },
      {
        id: 'ppl-legs',
        dayLabel: 'Legs',
        name: 'Leg Day · quads, hamstrings, glutes, calves',
        exercises: [
          { exerciseRef: 'back-squat', sets: 4, reps: 6, loadHint: 'RPE 8' },
          { exerciseRef: 'romanian-deadlift', sets: 3, reps: 8 },
          { exerciseRef: 'leg-press', sets: 3, reps: 12 },
          { exerciseRef: 'lying-leg-curl', sets: 3, reps: 12 },
          { exerciseRef: 'standing-calf-raise', sets: 4, reps: 15 },
          { exerciseRef: 'plank', sets: 3, reps: 1, loadHint: '60s hold' },
        ],
      },
    ],
  },

  // ── 2. Upper / Lower 4x ─────────────────────────────────────────
  {
    id: 'upper-lower-4x',
    name: 'Upper / Lower 4×',
    description:
      'Four days a week alternating upper and lower body. Balances strength + hypertrophy and fits a tight schedule.',
    author: 'Common programming',
    daysPerWeek: 4,
    level: 'intermediate',
    goals: ['strength', 'hypertrophy'],
    equipment: ['barbell', 'dumbbells', 'cables'],
    workouts: [
      {
        id: 'ul-upper-a',
        dayLabel: 'Upper A',
        name: 'Upper A · bench focus',
        exercises: [
          { exerciseRef: 'barbell-bench-press', sets: 4, reps: 5, loadHint: 'RPE 8' },
          { exerciseRef: 'barbell-row', sets: 4, reps: 8 },
          { exerciseRef: 'dumbbell-shoulder-press', sets: 3, reps: 10 },
          { exerciseRef: 'lat-pulldown', sets: 3, reps: 12 },
          { exerciseRef: 'lateral-raise', sets: 3, reps: 15 },
          { exerciseRef: 'tricep-pushdown', sets: 3, reps: 12 },
        ],
      },
      {
        id: 'ul-lower-a',
        dayLabel: 'Lower A',
        name: 'Lower A · squat focus',
        exercises: [
          { exerciseRef: 'back-squat', sets: 4, reps: 5, loadHint: 'RPE 8' },
          { exerciseRef: 'romanian-deadlift', sets: 3, reps: 8 },
          { exerciseRef: 'leg-press', sets: 3, reps: 10 },
          { exerciseRef: 'lying-leg-curl', sets: 3, reps: 12 },
          { exerciseRef: 'standing-calf-raise', sets: 4, reps: 12 },
        ],
      },
      {
        id: 'ul-upper-b',
        dayLabel: 'Upper B',
        name: 'Upper B · overhead press focus',
        exercises: [
          { exerciseRef: 'overhead-press', sets: 4, reps: 5, loadHint: 'RPE 8' },
          { exerciseRef: 'pull-up', sets: 4, reps: 8, loadHint: 'bodyweight' },
          { exerciseRef: 'incline-dumbbell-press', sets: 3, reps: 10 },
          { exerciseRef: 'seated-cable-row', sets: 3, reps: 12 },
          { exerciseRef: 'face-pull', sets: 3, reps: 15 },
          { exerciseRef: 'barbell-curl', sets: 3, reps: 10 },
        ],
      },
      {
        id: 'ul-lower-b',
        dayLabel: 'Lower B',
        name: 'Lower B · deadlift focus',
        exercises: [
          { exerciseRef: 'conventional-deadlift', sets: 3, reps: 5, loadHint: 'RPE 8' },
          { exerciseRef: 'front-squat', sets: 3, reps: 6 },
          { exerciseRef: 'bulgarian-split-squat', sets: 3, reps: 10 },
          { exerciseRef: 'lying-leg-curl', sets: 3, reps: 12 },
          { exerciseRef: 'hanging-leg-raise', sets: 3, reps: 10 },
        ],
      },
    ],
  },

  // ── 3. Wendler 5/3/1 BBB ────────────────────────────────────────
  {
    id: '531-bbb',
    name: '5/3/1 · Boring But Big',
    description:
      "Wendler's classic 5/3/1 strength program with 5×10 'Boring But Big' accessory volume on the same main lift.",
    author: 'Jim Wendler',
    daysPerWeek: 4,
    level: 'intermediate',
    goals: ['strength', 'hypertrophy'],
    equipment: ['barbell'],
    workouts: [
      {
        id: '531-press',
        dayLabel: 'Press',
        name: 'Overhead press day',
        exercises: [
          { exerciseRef: 'overhead-press', sets: 3, reps: 5, loadHint: '65/75/85% TM' },
          { exerciseRef: 'overhead-press', sets: 5, reps: 10, loadHint: '50% TM · BBB' },
          { exerciseRef: 'pull-up', sets: 5, reps: 10, loadHint: 'bodyweight' },
        ],
      },
      {
        id: '531-deadlift',
        dayLabel: 'Deadlift',
        name: 'Deadlift day',
        exercises: [
          { exerciseRef: 'conventional-deadlift', sets: 3, reps: 5, loadHint: '65/75/85% TM' },
          { exerciseRef: 'conventional-deadlift', sets: 5, reps: 10, loadHint: '50% TM · BBB' },
          { exerciseRef: 'hanging-leg-raise', sets: 5, reps: 10 },
        ],
      },
      {
        id: '531-bench',
        dayLabel: 'Bench',
        name: 'Bench press day',
        exercises: [
          { exerciseRef: 'barbell-bench-press', sets: 3, reps: 5, loadHint: '65/75/85% TM' },
          { exerciseRef: 'barbell-bench-press', sets: 5, reps: 10, loadHint: '50% TM · BBB' },
          { exerciseRef: 'barbell-row', sets: 5, reps: 10 },
        ],
      },
      {
        id: '531-squat',
        dayLabel: 'Squat',
        name: 'Squat day',
        exercises: [
          { exerciseRef: 'back-squat', sets: 3, reps: 5, loadHint: '65/75/85% TM' },
          { exerciseRef: 'back-squat', sets: 5, reps: 10, loadHint: '50% TM · BBB' },
          { exerciseRef: 'plank', sets: 3, reps: 1, loadHint: '60s hold' },
        ],
      },
    ],
  },

  // ── 4. Greyskull LP ─────────────────────────────────────────────
  {
    id: 'greyskull-lp',
    name: 'Greyskull LP',
    description:
      'Three-day novice linear progression. AMRAP top set on the main lift each session — push the last set to failure.',
    author: 'John Sheaffer',
    daysPerWeek: 3,
    level: 'novice',
    goals: ['strength', 'hypertrophy'],
    equipment: ['barbell'],
    workouts: [
      {
        id: 'gslp-a',
        dayLabel: 'Day A',
        name: 'Day A · bench + squat',
        exercises: [
          { exerciseRef: 'barbell-bench-press', sets: 3, reps: 5, loadHint: 'last set AMRAP' },
          { exerciseRef: 'barbell-row', sets: 3, reps: 5, loadHint: 'last set AMRAP' },
          { exerciseRef: 'back-squat', sets: 2, reps: 5, loadHint: 'last set AMRAP' },
        ],
      },
      {
        id: 'gslp-b',
        dayLabel: 'Day B',
        name: 'Day B · press + deadlift',
        exercises: [
          { exerciseRef: 'overhead-press', sets: 3, reps: 5, loadHint: 'last set AMRAP' },
          { exerciseRef: 'pull-up', sets: 3, reps: 5, loadHint: 'AMRAP if able' },
          { exerciseRef: 'conventional-deadlift', sets: 1, reps: 5, loadHint: 'AMRAP' },
        ],
      },
    ],
  },

  // ── 5. Starting Strength ────────────────────────────────────────
  {
    id: 'starting-strength',
    name: 'Starting Strength',
    description:
      'Mark Rippetoe novice barbell program. Three-day full-body alternation, linear progression on the big lifts.',
    author: 'Mark Rippetoe',
    daysPerWeek: 3,
    level: 'novice',
    goals: ['strength'],
    equipment: ['barbell'],
    workouts: [
      {
        id: 'ss-a',
        dayLabel: 'Day A',
        name: 'Workout A · squat + press + deadlift',
        exercises: [
          { exerciseRef: 'back-squat', sets: 3, reps: 5 },
          { exerciseRef: 'overhead-press', sets: 3, reps: 5 },
          { exerciseRef: 'conventional-deadlift', sets: 1, reps: 5 },
        ],
      },
      {
        id: 'ss-b',
        dayLabel: 'Day B',
        name: 'Workout B · squat + bench + deadlift',
        exercises: [
          { exerciseRef: 'back-squat', sets: 3, reps: 5 },
          { exerciseRef: 'barbell-bench-press', sets: 3, reps: 5 },
          { exerciseRef: 'conventional-deadlift', sets: 1, reps: 5 },
        ],
      },
    ],
  },

  // ── 6. Recommended Routine (calisthenics) ───────────────────────
  {
    id: 'rr-calisthenics',
    name: 'Recommended Routine',
    description:
      'r/bodyweightfitness three-day calisthenics routine. Bodyweight only. Strength-skill balanced.',
    author: 'r/bodyweightfitness',
    daysPerWeek: 3,
    level: 'novice',
    goals: ['general', 'strength'],
    equipment: ['bodyweight', 'pull-up-bar'],
    workouts: [
      {
        id: 'rr-full',
        dayLabel: 'Full',
        name: 'Full body session · 3× per week',
        exercises: [
          { exerciseRef: 'pull-up', sets: 3, reps: 8, loadHint: 'bodyweight' },
          { exerciseRef: 'dip', sets: 3, reps: 8, loadHint: 'bodyweight' },
          { exerciseRef: 'push-up', sets: 3, reps: 12, loadHint: 'progress to harder variant' },
          { exerciseRef: 'inverted-row', sets: 3, reps: 10 },
          { exerciseRef: 'bulgarian-split-squat', sets: 3, reps: 10, loadHint: 'bodyweight' },
          { exerciseRef: 'plank', sets: 3, reps: 1, loadHint: '45-60s hold' },
        ],
      },
    ],
  },
];

/**
 * Look up a program by id from EITHER the built-in templates above OR the
 * user's saved programs (AI-generated, custom). Built-in wins on collision
 * — they're the canonical source.
 */
export function getProgram(id: string): Program | undefined {
  const builtin = PROGRAMS.find((p) => p.id === id);
  if (builtin) return builtin;
  return usePrograms.getState().savedPrograms.find((p) => p.id === id);
}

export function getWorkout(programId: string, workoutId: string) {
  const p = getProgram(programId);
  if (!p) return undefined;
  return p.workouts.find((w) => w.id === workoutId);
}
