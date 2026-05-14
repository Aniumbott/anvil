/**
 * Bundled mobility routines.
 *
 * Each routine is a sequence of timed moves. Phase 5 will let users build
 * custom routines; for v1 these five cover the most-needed warm-ups and
 * cool-downs for the lifts in `data/programs.ts`.
 */

export type MobilityMove = {
  name: string;
  /** Seconds. */
  duration: number;
  /** Short instruction shown during the move. */
  cue?: string;
};

export type MobilityRoutine = {
  id: string;
  name: string;
  description: string;
  category: 'warm-up' | 'cool-down' | 'recovery' | 'morning';
  /** Total estimated minutes. */
  estimatedMinutes: number;
  moves: MobilityMove[];
};

export const MOBILITY_ROUTINES: MobilityRoutine[] = [
  {
    id: 'morning-mobility',
    name: 'Morning Mobility',
    description: 'Five-minute full-body unwind. Best done after waking, before coffee.',
    category: 'morning',
    estimatedMinutes: 5,
    moves: [
      { name: "Cat-cow", duration: 45, cue: '5 slow cycles, breathing deep' },
      { name: 'Thoracic windmill', duration: 60, cue: '30s each side' },
      { name: 'World’s greatest stretch', duration: 90, cue: '45s per side' },
      { name: 'Hip flexor stretch', duration: 60, cue: '30s per side' },
      { name: '90/90 hip rotation', duration: 45, cue: '8 slow reps per side' },
    ],
  },
  {
    id: 'pre-squat-warmup',
    name: 'Pre-Squat Warm-up',
    description: 'Open hips, knees, and ankles before loaded squatting.',
    category: 'warm-up',
    estimatedMinutes: 7,
    moves: [
      { name: 'Goblet squat hold', duration: 60, cue: 'Pry knees open, breathe' },
      { name: 'Ankle dorsiflexion (wall)', duration: 60, cue: '30s per side' },
      { name: 'Cossack squat', duration: 60, cue: '6 reps per side' },
      { name: 'Glute bridge', duration: 45, cue: '12 reps slow' },
      { name: 'Bodyweight squat', duration: 60, cue: '10 reps, full depth' },
    ],
  },
  {
    id: 'pre-bench-warmup',
    name: 'Pre-Bench Warm-up',
    description: 'Open thoracic spine, shoulders, and wake up the chest pattern.',
    category: 'warm-up',
    estimatedMinutes: 6,
    moves: [
      { name: 'Foam roll T-spine', duration: 60, cue: 'Mid-back, 8-10 passes' },
      { name: 'Wall slide', duration: 45, cue: '10 controlled reps' },
      { name: 'Band pull-apart', duration: 60, cue: '15 reps, squeeze shoulder blades' },
      { name: 'Push-up to down-dog', duration: 60, cue: '8 reps slow' },
      { name: 'Empty bar bench press', duration: 60, cue: '10 reps, groove the pattern' },
    ],
  },
  {
    id: 'pre-deadlift-warmup',
    name: 'Pre-Deadlift Warm-up',
    description: 'Posterior chain prep before pulling heavy.',
    category: 'warm-up',
    estimatedMinutes: 6,
    moves: [
      { name: 'Hamstring sweep', duration: 60, cue: '10 reps each leg' },
      { name: 'Hip airplane', duration: 60, cue: '6 reps per side, slow' },
      { name: 'KB deadlift drill', duration: 60, cue: '10 reps, hinge pattern' },
      { name: 'Glute bridge', duration: 60, cue: '12 reps, squeeze top' },
      { name: 'Light deadlift', duration: 60, cue: 'Empty bar or 60% × 5' },
    ],
  },
  {
    id: 'post-workout-cooldown',
    name: 'Post-Workout Cool-down',
    description: 'Decompress after training. Lowers heart rate, hits sore areas.',
    category: 'cool-down',
    estimatedMinutes: 6,
    moves: [
      { name: 'Diaphragmatic breathing', duration: 90, cue: '4s in, 6s out, supine' },
      { name: 'Couch stretch (quads)', duration: 60, cue: '30s per side' },
      { name: 'Pigeon pose (glutes)', duration: 60, cue: '30s per side' },
      { name: "Doorway pec stretch", duration: 60, cue: '30s per side' },
      { name: 'Child’s pose', duration: 90, cue: 'Hands forward, breathe' },
    ],
  },
];

export function getMobilityRoutine(id: string): MobilityRoutine | undefined {
  return MOBILITY_ROUTINES.find((r) => r.id === id);
}
