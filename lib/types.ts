/**
 * Anvil domain types — single source of truth.
 *
 * Mirrors `docs/DATA_MODEL.md`. When schema evolves, update both this file
 * and the Firestore migration script in tandem.
 */

/** Muscle group slugs. Aligned with react-native-body-highlighter where possible. */
export type MuscleGroup =
  | 'chest'
  | 'upper-back'
  | 'lower-back'
  | 'lats'
  | 'traps'
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'obliques'
  | 'hip-flexors'
  | 'adductors'
  | 'abductors'
  | 'neck';

export type Equipment =
  | 'barbell'
  | 'dumbbells'
  | 'machines'
  | 'cables'
  | 'bodyweight'
  | 'bands'
  | 'kettlebells'
  | 'pull-up-bar'
  | 'medicine-ball'
  | 'foam-roller'
  | 'ez-bar'
  | 'exercise-ball'
  | 'other';

export type ExerciseCategory =
  | 'strength'
  | 'plyometrics'
  | 'cardio'
  | 'mobility'
  | 'stretching';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type Force = 'push' | 'pull' | 'static';

export type Mechanic = 'compound' | 'isolation';

export type Exercise = {
  /** Slug used in routes and as the canonical id. */
  id: string;
  name: string;
  aliases: string[];
  category: ExerciseCategory;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment[];
  level: Difficulty;
  force: Force;
  mechanic: Mechanic;
  instructions: string[];
  /** Optional descriptive notes (cues, common errors). */
  notes?: string;
};

/** Human-readable labels for muscle slugs — used in UI. */
export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  'upper-back': 'Upper Back',
  'lower-back': 'Lower Back',
  lats: 'Lats',
  traps: 'Traps',
  'front-delts': 'Front Delts',
  'side-delts': 'Side Delts',
  'rear-delts': 'Rear Delts',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  abs: 'Abs',
  obliques: 'Obliques',
  'hip-flexors': 'Hip Flexors',
  adductors: 'Adductors',
  abductors: 'Abductors',
  neck: 'Neck',
};

// ─── Programs ─────────────────────────────────────────────────────────

export type ProgramGoal = 'strength' | 'hypertrophy' | 'conditioning' | 'general';
export type ProgramLevel = 'novice' | 'intermediate' | 'advanced';

export type ProgramExercise = {
  exerciseRef: string;
  sets: number;
  reps: number;
  /** Human-readable load hint such as '75% 1RM', 'RPE 8', 'bodyweight'. */
  loadHint?: string;
  notes?: string;
};

export type ProgramWorkout = {
  id: string;
  /** Short, e.g. 'Push A', 'Day 1', 'Upper'. */
  dayLabel: string;
  /** Full, e.g. 'Push Day · chest, shoulders, triceps'. */
  name: string;
  exercises: ProgramExercise[];
};

export type Program = {
  id: string;
  name: string;
  description: string;
  author: string;
  daysPerWeek: number;
  level: ProgramLevel;
  goals: ProgramGoal[];
  /** Equipment needed across all workouts in the program. */
  equipment: Equipment[];
  workouts: ProgramWorkout[];
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbells: 'Dumbbells',
  machines: 'Machine',
  cables: 'Cable',
  bodyweight: 'Bodyweight',
  bands: 'Bands',
  kettlebells: 'Kettlebells',
  'pull-up-bar': 'Pull-up bar',
  'medicine-ball': 'Med ball',
  'foam-roller': 'Foam roller',
  'ez-bar': 'EZ bar',
  'exercise-ball': 'Exercise ball',
  other: 'Other',
};

/**
 * react-native-body-highlighter uses its own (narrower) muscle slug set.
 * Map our slugs to theirs for rendering. Unmapped muscles (e.g. hip-flexors,
 * abductors) are silently dropped — no slug exists in the library.
 *
 * Note: the library collapses all three deltoid heads into a single
 * 'deltoids' slug; we expose front/side/rear in our domain anyway because
 * programming distinguishes them, even if the body map cannot.
 */
export const BODY_HIGHLIGHTER_SLUG: Partial<Record<MuscleGroup, string>> = {
  chest: 'chest',
  'upper-back': 'upper-back',
  'lower-back': 'lower-back',
  lats: 'upper-back',
  traps: 'trapezius',
  'front-delts': 'deltoids',
  'side-delts': 'deltoids',
  'rear-delts': 'deltoids',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'forearm',
  quads: 'quadriceps',
  hamstrings: 'hamstring',
  glutes: 'gluteal',
  calves: 'calves',
  abs: 'abs',
  obliques: 'obliques',
  adductors: 'adductors',
  neck: 'neck',
};
