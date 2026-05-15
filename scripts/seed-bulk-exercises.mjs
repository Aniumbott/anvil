#!/usr/bin/env node
/**
 * Convert free-exercise-db's exercises.json (yuhonas/free-exercise-db, Public
 * Domain) into Anvil's Exercise[] shape and write to data/exercises-bulk.ts.
 *
 * Usage:
 *   curl -sL https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json -o /tmp/free-exercise-db.json
 *   node scripts/seed-bulk-exercises.mjs /tmp/free-exercise-db.json
 *
 * Idempotent — overwrite the generated file each run. The 30 curated
 * exercises in data/exercises.ts remain (they're more carefully written).
 * Library queries union both arrays via lib/exerciseDb.ts.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const input = process.argv[2] ?? '/tmp/free-exercise-db.json';
const output = path.join(__dirname, '..', 'data', 'exercises-bulk.ts');

const raw = JSON.parse(fs.readFileSync(input, 'utf8'));

const equipmentMap = {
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

function slugify(input) {
  return input
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const out = [];
const seenIds = new Set();

for (const r of raw) {
  // Equipment
  const equipmentKey = r.equipment ? r.equipment.toLowerCase() : null;
  const equipment = equipmentKey ? equipmentMap[equipmentKey] : null;
  if (!equipment) continue;

  // Muscles
  const primary = (r.primaryMuscles ?? [])
    .map((m) => muscleMap[m.toLowerCase()])
    .filter(Boolean);
  if (primary.length === 0) continue;
  const secondary = (r.secondaryMuscles ?? [])
    .map((m) => muscleMap[m.toLowerCase()])
    .filter(Boolean)
    .filter((m) => !primary.includes(m));

  // Category
  const categoryKey = r.category ? r.category.toLowerCase() : 'strength';
  const category = categoryMap[categoryKey] ?? 'strength';

  // Force
  const force = r.force === 'push' || r.force === 'pull' || r.force === 'static' ? r.force : 'static';

  // Level
  const level =
    r.level === 'beginner'
      ? 'beginner'
      : r.level === 'intermediate'
        ? 'intermediate'
        : 'advanced';

  // Mechanic
  const mechanic = r.mechanic === 'compound' ? 'compound' : 'isolation';

  // Id
  let id = slugify(r.id ?? r.name);
  if (!id || seenIds.has(id)) {
    let n = 2;
    let candidate = `${id}-${n}`;
    while (seenIds.has(candidate)) {
      n++;
      candidate = `${id}-${n}`;
    }
    id = candidate;
  }
  seenIds.add(id);

  out.push({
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

const header = `import type { Exercise } from '@/lib/types';

/**
 * Bulk-seeded exercises generated from yuhonas/free-exercise-db (Public Domain).
 *
 * DO NOT EDIT BY HAND. Regenerate with:
 *   curl -sL https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json -o /tmp/free-exercise-db.json
 *   node scripts/seed-bulk-exercises.mjs /tmp/free-exercise-db.json
 *
 * Source schema: { name, force, level, mechanic, equipment, primaryMuscles,
 * secondaryMuscles, instructions, category, id }.
 * Equipment / muscle slugs are mapped to Anvil's enums in the converter.
 */

export const BULK_EXERCISES: Exercise[] = ${JSON.stringify(out, null, 2)};
`;

fs.writeFileSync(output, header);
console.log(`Wrote ${out.length} exercises to ${output}`);
