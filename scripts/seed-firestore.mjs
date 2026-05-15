#!/usr/bin/env node
/* eslint-disable */
/**
 * One-time Firestore seed script.
 *
 * Uploads bundled library data (equipment, exercises, programs, mobility)
 * to the `library/v1/{collection}/{id}` paths used by `lib/repo/library.ts`.
 *
 * One-time setup (you only do this once):
 *   1. Install dev deps:
 *        npm i -D tsx firebase-admin
 *
 *   2. Create a Firebase service-account key:
 *        Firebase Console → Project Settings → Service accounts →
 *        Generate new private key. Save the downloaded JSON as
 *        `firebase-service-account.json` in the project root.
 *        IMPORTANT: this file is .gitignored. NEVER commit it.
 *
 * To run (every time you want to push bundled data up to Firestore):
 *        npx tsx scripts/seed-firestore.mjs
 *
 * Existing documents are overwritten (set, not merge).
 */

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

import { EQUIPMENT_INFO } from '../data/equipmentInfo.ts';
import { EXERCISES } from '../data/exercises.ts';
import { CURATED_EXERCISES } from '../data/exercises-curated.ts';
import { PROGRAMS } from '../data/programs.ts';
import { MOBILITY_ROUTINES } from '../data/mobility.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(__dirname, '..');

const SERVICE_ACCOUNT_PATH = resolve(PROJECT_ROOT, 'firebase-service-account.json');

if (!existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error('❌ firebase-service-account.json not found at project root.');
  console.error('   Download a service-account key from Firebase Console:');
  console.error('   Project Settings → Service accounts → Generate new private key');
  console.error('   Then save it as firebase-service-account.json in:', PROJECT_ROOT);
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(SERVICE_ACCOUNT_PATH, 'utf-8'));
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

// Merge hand-curated + curated exercises, hand-curated wins on collision
function mergedExercises() {
  const seen = new Set();
  const out = [];
  for (const e of EXERCISES) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  for (const e of CURATED_EXERCISES) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
}

async function seedCollection(name, items, idFn) {
  if (!items || items.length === 0) {
    console.log(`\n→ Skipping library/v1/${name} (no items)`);
    return;
  }
  console.log(`\n→ Seeding library/v1/${name} (${items.length} docs)…`);
  // Firestore batch limit is 500. Chunk if needed.
  const CHUNK = 400;
  let written = 0;
  for (let i = 0; i < items.length; i += CHUNK) {
    const slice = items.slice(i, i + CHUNK);
    const batch = db.batch();
    for (const item of slice) {
      const id = idFn(item);
      if (!id) {
        console.warn('  ⚠ Skipping item without id:', item);
        continue;
      }
      const ref = db.collection('library').doc('v1').collection(name).doc(id);
      batch.set(ref, item);
      written += 1;
    }
    await batch.commit();
  }
  console.log(`  ✓ Wrote ${written} docs to library/v1/${name}`);
}

async function main() {
  console.log('🔧 Seeding Anvil library to Firestore…');

  // Equipment is a slug-keyed map; flatten to array of { id, ...info } docs
  const equipmentItems = Object.entries(EQUIPMENT_INFO).map(
    ([slug, info]) => ({ id: slug, ...info }),
  );

  await seedCollection('equipment', equipmentItems, (e) => e.id);
  await seedCollection('exercises', mergedExercises(), (e) => e.id);
  await seedCollection('programs', PROGRAMS, (p) => p.id);
  await seedCollection('mobility', MOBILITY_ROUTINES, (m) => m.id);

  console.log('\n✅ Library seeded. The app will pick this up on its next sync.');
  console.log('   In the app: Settings → Sync library now.');
  process.exit(0);
}

main().catch((err) => {
  console.error('\n❌ Seed failed:', err);
  process.exit(1);
});
