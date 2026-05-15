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
  // Free weights
  | 'barbell'
  | 'dumbbells'
  | 'ez-bar'
  | 'trap-bar'
  | 'kettlebells'
  | 'plates'
  // Plate-loaded / pin-loaded machines
  | 'smith-machine'
  | 'hack-squat'
  | 'leg-press'
  | 'leg-extension'
  | 'leg-curl'
  | 'pec-deck'
  | 'lat-pulldown'
  | 'seated-row-machine'
  | 'chest-press-machine'
  | 'shoulder-press-machine'
  | 'preacher-bench'
  | 'ghr-bench'
  | 'back-extension-bench'
  | 'calf-raise-machine'
  | 'machines'
  // Cables
  | 'cables'
  // Bodyweight + accessories
  | 'bodyweight'
  | 'pull-up-bar'
  | 'dip-bar'
  | 'bench'
  | 'bands'
  | 'suspension-trainer'
  | 'medicine-ball'
  | 'slam-ball'
  | 'foam-roller'
  | 'exercise-ball'
  | 'plyo-box'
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
  // Free weights
  barbell: 'Barbell',
  dumbbells: 'Dumbbells',
  'ez-bar': 'EZ bar',
  'trap-bar': 'Trap bar',
  kettlebells: 'Kettlebell',
  plates: 'Plate',
  // Machines
  'smith-machine': 'Smith machine',
  'hack-squat': 'Hack squat',
  'leg-press': 'Leg press',
  'leg-extension': 'Leg extension',
  'leg-curl': 'Leg curl',
  'pec-deck': 'Pec deck',
  'lat-pulldown': 'Lat pulldown',
  'seated-row-machine': 'Seated row machine',
  'chest-press-machine': 'Chest press machine',
  'shoulder-press-machine': 'Shoulder press machine',
  'preacher-bench': 'Preacher bench',
  'ghr-bench': 'GHR bench',
  'back-extension-bench': 'Back extension',
  'calf-raise-machine': 'Calf raise machine',
  machines: 'Other machine',
  // Cables
  cables: 'Cable',
  // Bodyweight + accessories
  bodyweight: 'Bodyweight',
  'pull-up-bar': 'Pull-up bar',
  'dip-bar': 'Dip bar',
  bench: 'Bench',
  bands: 'Bands',
  'suspension-trainer': 'Suspension trainer',
  'medicine-ball': 'Med ball',
  'slam-ball': 'Slam ball',
  'foam-roller': 'Foam roller',
  'exercise-ball': 'Exercise ball',
  'plyo-box': 'Plyo box',
  other: 'Other',
};

/** Grouping for the equipment library grid. */
export type EquipmentCategory = 'free-weight' | 'machine' | 'cable' | 'bodyweight';

export const EQUIPMENT_CATEGORY: Record<Equipment, EquipmentCategory> = {
  barbell: 'free-weight',
  dumbbells: 'free-weight',
  'ez-bar': 'free-weight',
  'trap-bar': 'free-weight',
  kettlebells: 'free-weight',
  plates: 'free-weight',
  'smith-machine': 'machine',
  'hack-squat': 'machine',
  'leg-press': 'machine',
  'leg-extension': 'machine',
  'leg-curl': 'machine',
  'pec-deck': 'machine',
  'lat-pulldown': 'machine',
  'seated-row-machine': 'machine',
  'chest-press-machine': 'machine',
  'shoulder-press-machine': 'machine',
  'preacher-bench': 'machine',
  'ghr-bench': 'machine',
  'back-extension-bench': 'machine',
  'calf-raise-machine': 'machine',
  machines: 'machine',
  cables: 'cable',
  bodyweight: 'bodyweight',
  'pull-up-bar': 'bodyweight',
  'dip-bar': 'bodyweight',
  bench: 'bodyweight',
  bands: 'bodyweight',
  'suspension-trainer': 'bodyweight',
  'medicine-ball': 'bodyweight',
  'slam-ball': 'bodyweight',
  'foam-roller': 'bodyweight',
  'exercise-ball': 'bodyweight',
  'plyo-box': 'bodyweight',
  other: 'bodyweight',
};

export const EQUIPMENT_CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  'free-weight': 'Free weights',
  machine: 'Machines',
  cable: 'Cables',
  bodyweight: 'Bodyweight / accessories',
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
