#!/usr/bin/env node
/**
 * Curate the bulk exercises into a polished list of widely-known modern lifts
 * and re-tag equipment with name-based heuristics.
 *
 * Source: free-exercise-db's exercises.json (Public Domain) — same file we
 * used for the bulk seed.
 *
 * Strategy:
 *   1. Whitelist by name — KEEP only entries whose names match common,
 *      widely-known patterns. Drop obscure or duplicate variants.
 *   2. Heuristically re-tag equipment based on name (e.g. "Smith Machine
 *      Squat" → smith-machine instead of generic machine).
 *   3. Output as data/exercises-curated.ts.
 *
 * Re-run after refreshing /tmp/free-exercise-db.json:
 *   node scripts/curate-exercises.mjs /tmp/free-exercise-db.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const input = process.argv[2] ?? '/tmp/free-exercise-db.json';
const output = path.join(__dirname, '..', 'data', 'exercises-curated.ts');

const raw = JSON.parse(fs.readFileSync(input, 'utf8'));

// ──────────────────────────────────────────────────────────────────────
// 1. Name whitelist — case-insensitive substring matchers.
// Each entry: { match: RegExp, keep: boolean }
// We keep if ANY match.keep is true.
// ──────────────────────────────────────────────────────────────────────

const KEEP_PATTERNS = [
  // Big barbell lifts
  /^Barbell (Bench Press|Squat|Deadlift|Row|Curl|Shrug|Lunge|Hip Thrust|Good Morning|Snatch|Clean|Press)\b/i,
  /^Barbell (Front|Back|Box|Pause|Pin) (Squat|Bench)\b/i,
  /^Barbell Floor Press$/i,
  /^Bench Press$/i,
  /^Decline Bench Press$/i,
  /^Incline Bench Press$/i,
  /^Close-Grip Bench Press$/i,
  /^Front Squat$/i,
  /^Back Squat$/i,
  /^Overhead Press$/i,
  /^Push Press$/i,
  /^Pendlay Row$/i,
  /^Romanian Deadlift$/i,
  /^Stiff[- ]Leg(ged)? Deadlift$/i,
  /^Sumo Deadlift$/i,
  /^Conventional Deadlift$/i,
  /^Power Clean$/i,
  /^Power Snatch$/i,
  /^Hang Clean$/i,
  /^Clean (and|&) Press$/i,
  /^Clean and Jerk$/i,

  // Trap bar
  /Trap Bar Deadlift/i,
  /Hex Bar Deadlift/i,

  // Dumbbell staples
  /^Dumbbell (Bench Press|Row|Curl|Shoulder Press|Lateral Raise|Front Raise|Rear (Lateral|Delt) Raise|Lunge|Squat|Deadlift|Fly|Flyes|Press|Shrug|Pullover|Step-?Up|Tricep Extension|Hammer Curl|Concentration Curl)\b/i,
  /^Incline Dumbbell (Press|Curl|Fly|Flyes|Bench Press)$/i,
  /^Decline Dumbbell (Press|Bench Press|Fly|Flyes)$/i,
  /^Single[- ]Arm Dumbbell Row$/i,
  /^Goblet Squat$/i,
  /^Bulgarian Split Squat$/i,

  // Machines (will get specific tags via heuristics below)
  /^Leg Press$/i,
  /^Hack Squat$/i,
  /^Smith Machine \w/i,
  /^Pec Deck$/i,
  /^Cable Crossover$/i,
  /^Lat Pulldown$/i,
  /^Wide-?Grip Lat Pulldown$/i,
  /^Close-?Grip Lat Pulldown$/i,
  /^V[- ]?Bar Pulldown$/i,
  /^Seated Cable Row$/i,
  /^Cable Row$/i,
  /^Machine Bench Press$/i,
  /^Machine Shoulder Press$/i,
  /^Leg Extension$/i,
  /^(Lying|Seated|Standing) Leg Curl$/i,
  /^Standing Calf Raise$/i,
  /^Seated Calf Raise$/i,
  /^Donkey Calf Raise$/i,
  /^Back Extension$/i,
  /^45 Degree Back Extension$/i,
  /^Hyperextension/i,
  /^Glute Ham Raise$/i,
  /^Reverse Hyperextension$/i,
  /^Preacher Curl$/i,
  /^Hammer Strength /i,

  // Cable isolation
  /^Cable (Curl|Lateral Raise|Crunch|Pull[- ]?Through|Tricep Pushdown|Pushdown|Kickback|Wood Chop|Pullover)$/i,
  /^Tricep Pushdown$/i,
  /^Triceps Pushdown - Rope Attachment$/i,
  /^Rope Pushdown$/i,
  /^Face Pull/i,
  /^Cable Face Pull$/i,
  /^Cable Lateral Raise$/i,
  /^Cable Reverse Fly$/i,

  // Bodyweight staples
  /^Push[- ]?Ups?$/i,
  /^Pull[- ]?Ups?$/i,
  /^Chin[- ]?Ups?$/i,
  /^Wide[- ]?Grip Pull[- ]?Up$/i,
  /^Close[- ]?Grip Pull[- ]?Up$/i,
  /^Dips?$/i,
  /^Ring Dips?$/i,
  /^Pike Push[- ]?Up$/i,
  /^Diamond Push[- ]?Up$/i,
  /^Inverted Rows?$/i,
  /^Bodyweight Row$/i,
  /^Plank$/i,
  /^Side Plank$/i,
  /^Hollow Hold$/i,
  /^Sit[- ]?Ups?$/i,
  /^Crunch(es)?$/i,
  /^Hanging (Knee|Leg) Raise$/i,
  /^Pistol Squat$/i,
  /^Wall Sit$/i,
  /^Glute Bridge$/i,
  /^Hip Thrust/i,
  /^Burpee/i,
  /^Mountain Climbers?$/i,

  // Kettlebell
  /^Kettlebell (Swing|Goblet Squat|Press|Snatch|Clean|Row|Turkish Get[- ]?Up|Windmill|Halo|Deadlift)$/i,
  /^Two-Arm Kettlebell Swing$/i,
  /^One-Arm Kettlebell Swing$/i,
  /^Kettlebell Pass Between The Legs$/i,

  // Cardio
  /^Run(ning)?$/i,
  /^Walking$/i,
  /^Cycling$/i,
  /^Stationary Bike$/i,
  /^Rowing/i,
  /^Jump Rope$/i,
  /^Box Jump$/i,
  /^Sprint/i,

  // Stretching / mobility
  /^Pigeon Pose$/i,
  /^Hip Flexor Stretch$/i,
  /^Couch Stretch$/i,
  /^Cat[- ]?Cow$/i,
  /^Child'?s? Pose$/i,
  /^Downward Dog$/i,
  /^Thoracic /i,
  /^World'?s Greatest Stretch$/i,
  /^90\/90 (Hip|Hamstring)/i,
  /^Foam Roll/i,
];

const BLOCK_PATTERNS = [
  // Block obvious noise — gimmicky names, exact duplicates, etc.
  /\bIso[- ]?Lateral\b/i,
  /\bSelf Spotted\b/i,
  /\bBosu\b/i,
  /\bSandbag\b/i,
  /\bClap\b/i,
  /\bSpiderman\b/i,
];

// ──────────────────────────────────────────────────────────────────────
// 2. Equipment heuristics — refine the generic enum from the source data.
// ──────────────────────────────────────────────────────────────────────

const baseEquipmentMap = {
  'body only': 'bodyweight',
  barbell: 'barbell',
  dumbbell: 'dumbbells',
  machine: 'machines',
  cable: 'cables',
  'e-z curl bar': 'ez-bar',
  kettlebells: 'kettlebells',
  'foam roll': 'foam-roller',
  'medicine ball': 'medicine-ball',
  'exercise ball': 'exercise-ball',
  bands: 'bands',
  other: 'other',
  none: 'bodyweight',
};

const muscleMap = {
  chest: 'chest',
  back: 'upper-back',
  lats: 'lats',
  'lower back': 'lower-back',
  'middle back': 'upper-back',
  neck: 'neck',
  traps: 'traps',
  forearms: 'forearms',
  abdominals: 'abs',
  biceps: 'biceps',
  triceps: 'triceps',
  shoulders: 'side-delts',
  abductors: 'abductors',
  adductors: 'adductors',
  quadriceps: 'quads',
  hamstrings: 'hamstrings',
  glutes: 'glutes',
  calves: 'calves',
};

const categoryMap = {
  powerlifting: 'strength',
  strength: 'strength',
  stretching: 'stretching',
  cardio: 'cardio',
  'olympic weightlifting': 'strength',
  strongman: 'strength',
  plyometrics: 'plyometrics',
};

/** Name → specific equipment override. First match wins. */
const nameToEquipment = [
  [/Smith Machine/i, 'smith-machine'],
  [/^Hack Squat$/i, 'hack-squat'],
  [/^Leg Press$/i, 'leg-press'],
  [/^Leg Extension$/i, 'leg-extension'],
  [/Leg Curl/i, 'leg-curl'],
  [/^Pec Deck$/i, 'pec-deck'],
  [/Lat Pulldown|V-Bar Pulldown/i, 'lat-pulldown'],
  [/Seated Cable Row|Seated Row/i, 'seated-row-machine'],
  [/Machine Bench Press|Chest Press Machine/i, 'chest-press-machine'],
  [/Machine Shoulder Press|Shoulder Press Machine/i, 'shoulder-press-machine'],
  [/Preacher Curl/i, 'preacher-bench'],
  [/Glute Ham Raise|GHR/i, 'ghr-bench'],
  [/Back Extension|45 Degree Back Extension|Hyperextension/i, 'back-extension-bench'],
  [/Standing Calf Raise|Seated Calf Raise|Donkey Calf Raise/i, 'calf-raise-machine'],
  [/Trap Bar Deadlift|Hex Bar Deadlift/i, 'trap-bar'],
  [/Cable Crossover/i, 'cables'],
  [/Pull[- ]?Up|Chin[- ]?Up|Hanging.*Raise/i, 'pull-up-bar'],
  [/^Dips?$/i, 'dip-bar'],
  [/Ring Dips?/i, 'dip-bar'],
  [/Inverted Row|Bodyweight Row/i, 'bodyweight'],
  [/Box Jump/i, 'plyo-box'],
];

function refineEquipment(name, baseEquipment) {
  for (const [re, eq] of nameToEquipment) {
    if (re.test(name)) return eq;
  }
  return baseEquipment;
}

function slugify(input) {
  return input
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ──────────────────────────────────────────────────────────────────────
// Filter + transform
// ──────────────────────────────────────────────────────────────────────

const kept = [];
const seenNames = new Set();

for (const r of raw) {
  if (!r.name || typeof r.name !== 'string') continue;

  // Block list
  if (BLOCK_PATTERNS.some((re) => re.test(r.name))) continue;

  // Keep list
  if (!KEEP_PATTERNS.some((re) => re.test(r.name))) continue;

  // Dedupe by name (case-insensitive)
  const nameKey = r.name.toLowerCase();
  if (seenNames.has(nameKey)) continue;
  seenNames.add(nameKey);

  const equipmentKey = r.equipment ? r.equipment.toLowerCase() : null;
  const baseEq = equipmentKey ? baseEquipmentMap[equipmentKey] : null;
  if (!baseEq) continue;
  const equipment = refineEquipment(r.name, baseEq);

  const primary = (r.primaryMuscles ?? [])
    .map((m) => muscleMap[m.toLowerCase()])
    .filter(Boolean);
  if (primary.length === 0) continue;
  const secondary = (r.secondaryMuscles ?? [])
    .map((m) => muscleMap[m.toLowerCase()])
    .filter(Boolean)
    .filter((m) => !primary.includes(m));

  const categoryKey = r.category ? r.category.toLowerCase() : 'strength';
  const category = categoryMap[categoryKey] ?? 'strength';

  const force = r.force === 'push' || r.force === 'pull' || r.force === 'static' ? r.force : 'static';
  const level =
    r.level === 'beginner'
      ? 'beginner'
      : r.level === 'intermediate'
        ? 'intermediate'
        : 'advanced';
  const mechanic = r.mechanic === 'compound' ? 'compound' : 'isolation';

  const id = slugify(r.id ?? r.name);

  kept.push({
    id,
    name: r.name,
    aliases: [],
    category,
    primaryMuscles: primary,
    secondaryMuscles: secondary,
    equipment: [equipment],
    level,
    force,
    mechanic,
    instructions: (r.instructions ?? []).map((s) => s.trim()).filter(Boolean),
  });
}

// Sort alphabetically for stable diffs
kept.sort((a, b) => a.name.localeCompare(b.name));

const header = `import type { Exercise } from '@/lib/types';

/**
 * CURATED exercise list — ~${kept.length} widely-known, modern lifts.
 *
 * Filtered from yuhonas/free-exercise-db (Public Domain) by name whitelist,
 * then re-tagged with specific equipment slugs (smith-machine, hack-squat,
 * leg-press, pec-deck, etc.) via name-based heuristics.
 *
 * Regenerate: node scripts/curate-exercises.mjs /tmp/free-exercise-db.json
 */

export const CURATED_EXERCISES: Exercise[] = ${JSON.stringify(kept, null, 2)};
`;

fs.writeFileSync(output, header);
console.log(`Wrote ${kept.length} curated exercises to ${output}`);
