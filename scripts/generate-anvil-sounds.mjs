#!/usr/bin/env node
/**
 * Generates 4 synthesized "anvil-feel" WAV files used by the
 * silent/haptic/anvil feedback mode (see lib/haptics.ts).
 *
 * These are functional placeholders — distinguishable percussive cues
 * mapped to the four haptic intensity tiers. They're not high-fidelity
 * blacksmith recordings (we generate from sine harmonics + exponential
 * decay, no resonator modeling). Swap in real samples by overwriting
 * the same filenames; the runtime picks them up automatically.
 *
 * Output:
 *   assets/sounds/anvil/tap.wav    (~30 ms — Light + Selection)
 *   assets/sounds/anvil/clang.wav  (~220 ms — Medium + Success)
 *   assets/sounds/anvil/heavy.wav  (~400 ms — Heavy)
 *   assets/sounds/anvil/error.wav  (~220 ms — Warning + Error)
 *
 * Total bundle add: ~80 KB. All files are mono 16-bit PCM at 22050 Hz.
 *
 * Run with: node scripts/generate-anvil-sounds.mjs
 */

import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '..', 'assets', 'sounds', 'anvil');
const SAMPLE_RATE = 22050;
const BITS = 16;

/** Build a Float32 sample array from a generator function. */
function synthesize(durationSec, generator) {
  const n = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = generator(t);
  }
  return out;
}

/** Wrap raw Float32 [-1, 1] samples into a 16-bit PCM mono WAV buffer. */
function toWav(samples) {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // fmt chunk size
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32); // block align
  buf.writeUInt16LE(BITS, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    const clipped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clipped * 32767), 44 + i * 2);
  }
  return buf;
}

/** Exponential decay envelope: `1 → 0` over `tau` seconds. */
const decay = (t, tau) => Math.exp(-t / tau);

/** Tiny linear attack envelope so the very first sample isn't a click. */
const attack = (t, attackSec = 0.002) => Math.min(1, t / attackSec);

const sin = (t, hz) => Math.sin(2 * Math.PI * hz * t);

// ─── Voices ─────────────────────────────────────────────────────────────

/** Light tap — single bright transient. */
const tap = synthesize(0.045, (t) => {
  const env = attack(t) * decay(t, 0.012);
  return 0.45 * env * (sin(t, 2400) + 0.5 * sin(t, 3600));
});

/** Medium / success clang — broader, two harmonics + a touch of inharmonicity. */
const clang = synthesize(0.24, (t) => {
  const env = attack(t) * decay(t, 0.09);
  return 0.55 * env * (
    sin(t, 620) +
    0.6 * sin(t, 930) +
    0.3 * sin(t, 1480) +
    0.15 * sin(t, 2210)
  ) / 2.05;
});

/** Heavy strike — low fundamental + slow decay. */
const heavy = synthesize(0.42, (t) => {
  const env = attack(t, 0.004) * decay(t, 0.18);
  return 0.6 * env * (
    sin(t, 160) +
    0.7 * sin(t, 320) +
    0.4 * sin(t, 540)
  ) / 2.1;
});

/** Error / warning — dissonant interval that beats. */
const error = synthesize(0.22, (t) => {
  const env = attack(t) * decay(t, 0.09);
  return 0.5 * env * (sin(t, 280) + sin(t, 335)) / 2;
});

// ─── Write ──────────────────────────────────────────────────────────────

mkdirSync(OUT_DIR, { recursive: true });
const files = [
  ['tap.wav', tap],
  ['clang.wav', clang],
  ['heavy.wav', heavy],
  ['error.wav', error],
];
for (const [name, samples] of files) {
  const path = resolve(OUT_DIR, name);
  writeFileSync(path, toWav(samples));
  console.log(`wrote ${path} (${samples.length} samples, ${(samples.length * 2 + 44).toLocaleString()} bytes)`);
}
console.log('\nDone. Drop replacement WAV files at the same paths to swap voices.');
