#!/usr/bin/env node
/**
 * Anvil sound generator — modal synthesis with broadband attack noise.
 *
 * The previous version used naive sine harmonics + single exponential decay,
 * which sounded like a phone beep. This version models a real metal impact:
 *
 *   1. **Broadband attack burst** (1-5 ms) — the "click" of metal struck.
 *      A short window of band-passed noise gives the impulsive transient
 *      character (broadband energy at the very start), without which metal
 *      sounds artificial.
 *
 *   2. **Inharmonic modal resonances** — real metal vibrates in multiple
 *      modes simultaneously, at frequencies that are NOT integer multiples
 *      of a fundamental (unlike strings or air columns). Each mode has its
 *      own Q factor; lower modes decay slower than higher modes. Mode
 *      ratios chosen here approximate measured spectra of struck steel
 *      (anvils, bells, gongs).
 *
 *   3. **Noise modulation during decay** (~5% mix) — the subtle stochastic
 *      shimmer of metal vibrating against itself. Without it the decay
 *      sounds too pure.
 *
 *   4. **Peak normalization** — each voice scaled to peak 0.9 so all four
 *      have consistent loudness regardless of how many modes they stack.
 *
 * The four voices are tuned for distinct intensity tiers:
 *   tap.wav    : short, bright, high-frequency click
 *   clang.wav  : classic anvil "ting" — mid resonances, moderate decay
 *   heavy.wav  : deep strike — low fundamental, slow decay (~500 ms tail)
 *   error.wav  : dissonant low — three close fundamentals that beat
 *
 * Run with: node scripts/generate-anvil-sounds.mjs
 *
 * Replace any file at assets/sounds/anvil/{tap,clang,heavy,error}.wav to
 * swap voices — Metro picks up the new bytes on next bundle.
 */

import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '..', 'assets', 'sounds', 'anvil');
const SAMPLE_RATE = 22050;
const BITS = 16;

// ─── Signal-processing helpers ──────────────────────────────────────────

function synthesize(durationSec, generator) {
  const n = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = generator(i / SAMPLE_RATE, i);
  }
  return out;
}

/** Peak-normalize a signal to a target absolute peak (default 0.9). */
function normalize(samples, target = 0.9) {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  if (peak === 0) return samples;
  const gain = target / peak;
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * gain;
  return out;
}

/** Mix two equal-length signals at a given ratio (0..1 wet). */
function mix(dry, wet, wetRatio) {
  const n = Math.min(dry.length, wet.length);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = dry[i] * (1 - wetRatio) + wet[i] * wetRatio;
  return out;
}

/** Deterministic pseudo-random noise [-1, 1] from a seed (reproducible). */
function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return (s / 0x80000000); // [-1, 1)
  };
}

/** One-pole low-pass filter. cutoff in Hz. */
function lowpass(input, cutoffHz) {
  const out = new Float32Array(input.length);
  const dt = 1 / SAMPLE_RATE;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const alpha = dt / (rc + dt);
  let y = 0;
  for (let i = 0; i < input.length; i++) {
    y = y + alpha * (input[i] - y);
    out[i] = y;
  }
  return out;
}

/** One-pole high-pass filter. cutoff in Hz. */
function highpass(input, cutoffHz) {
  const out = new Float32Array(input.length);
  const dt = 1 / SAMPLE_RATE;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const alpha = rc / (rc + dt);
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < input.length; i++) {
    const y = alpha * (prevOut + input[i] - prevIn);
    out[i] = y;
    prevIn = input[i];
    prevOut = y;
  }
  return out;
}

/** Band-pass = HP then LP, in series. */
function bandpass(input, loHz, hiHz) {
  return lowpass(highpass(input, loHz), hiHz);
}

// ─── Voice generators ───────────────────────────────────────────────────

/**
 * Build a modal voice from a list of modes.
 *
 * Each mode is {freq, decay, gain}. Output is the sum of decaying
 * sinusoids: gain * exp(-t / decay) * sin(2π·freq·t).
 *
 * Attack adds a 2-4 ms band-passed noise burst centered around the highest
 * mode frequency, giving the impulsive transient.
 *
 * `noiseModRatio` is the fraction of low-amplitude decaying noise mixed
 * throughout (the metallic shimmer). 0 = pure modal, 0.1 = subtle texture.
 */
function modalVoice({
  durationSec,
  attackMs,
  attackBandLo,
  attackBandHi,
  modes,
  noiseModRatio = 0,
  noiseSeed = 42,
}) {
  const n = Math.floor(durationSec * SAMPLE_RATE);
  const noise = rng(noiseSeed);

  // Body: sum of decaying modes.
  const body = synthesize(durationSec, (t) => {
    let s = 0;
    for (const m of modes) {
      const env = Math.exp(-t / m.decay);
      s += m.gain * env * Math.sin(2 * Math.PI * m.freq * t);
    }
    return s;
  });

  // Attack: noise burst, band-passed around the mode region, fading over attackMs.
  const attackSamples = Math.floor((attackMs / 1000) * SAMPLE_RATE);
  const rawAttack = new Float32Array(n);
  for (let i = 0; i < attackSamples && i < n; i++) {
    const env = (attackSamples - i) / attackSamples;
    rawAttack[i] = noise() * env;
  }
  const filteredAttack = bandpass(rawAttack, attackBandLo, attackBandHi);
  // Scale the attack so it contributes meaningfully but doesn't dominate.
  for (let i = 0; i < filteredAttack.length; i++) filteredAttack[i] *= 0.8;

  // Sum body + attack.
  const sum = new Float32Array(n);
  for (let i = 0; i < n; i++) sum[i] = body[i] + filteredAttack[i];

  // Optional noise modulation through the decay (subtle metallic shimmer).
  if (noiseModRatio > 0) {
    const shimmer = new Float32Array(n);
    const slowDecay = modes.reduce((m, x) => Math.max(m, x.decay), 0);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      shimmer[i] = noise() * Math.exp(-t / slowDecay);
    }
    const filteredShimmer = bandpass(shimmer, 2000, 6000);
    return normalize(mix(sum, filteredShimmer, noiseModRatio));
  }

  return normalize(sum);
}

// ─── The four voices ────────────────────────────────────────────────────

/** Light tap — bright high-frequency click, ~50 ms total. */
const tap = modalVoice({
  durationSec: 0.05,
  attackMs: 1.5,
  attackBandLo: 2000,
  attackBandHi: 8000,
  modes: [
    { freq: 1850, decay: 0.012, gain: 1.0 },
    { freq: 2740, decay: 0.010, gain: 0.7 },
    { freq: 3920, decay: 0.008, gain: 0.4 },
    { freq: 5310, decay: 0.006, gain: 0.25 },
  ],
  noiseModRatio: 0.05,
  noiseSeed: 1,
});

/**
 * Classic anvil "ting" — clear ringing with mid resonances + slight
 * shimmer. ~280 ms tail. Modes use inharmonic ratios (~1, 1.52, 2.58,
 * 3.85, 5.42) typical of struck steel.
 */
const clang = modalVoice({
  durationSec: 0.32,
  attackMs: 3,
  attackBandLo: 800,
  attackBandHi: 5000,
  modes: [
    { freq: 480, decay: 0.18, gain: 0.9 },
    { freq: 730, decay: 0.14, gain: 0.8 },
    { freq: 1240, decay: 0.10, gain: 0.6 },
    { freq: 1850, decay: 0.08, gain: 0.45 },
    { freq: 2600, decay: 0.06, gain: 0.3 },
  ],
  noiseModRatio: 0.08,
  noiseSeed: 7,
});

/**
 * Heavy strike — low fundamental, several harmonics + inharmonics,
 * long ~500 ms decay. The PR-detection voice.
 */
const heavy = modalVoice({
  durationSec: 0.55,
  attackMs: 4,
  attackBandLo: 200,
  attackBandHi: 3000,
  modes: [
    { freq: 175, decay: 0.42, gain: 1.0 },
    { freq: 320, decay: 0.30, gain: 0.7 },
    { freq: 540, decay: 0.22, gain: 0.55 },
    { freq: 880, decay: 0.16, gain: 0.4 },
    { freq: 1380, decay: 0.10, gain: 0.25 },
    { freq: 2050, decay: 0.07, gain: 0.15 },
  ],
  noiseModRatio: 0.06,
  noiseSeed: 13,
});

/**
 * Error / warning — three close low fundamentals that beat against each
 * other, producing a dissonant low buzz. Short attack, ~220 ms decay.
 */
const error = modalVoice({
  durationSec: 0.24,
  attackMs: 2.5,
  attackBandLo: 200,
  attackBandHi: 2000,
  modes: [
    { freq: 215, decay: 0.14, gain: 1.0 },
    { freq: 285, decay: 0.13, gain: 0.95 },
    { freq: 365, decay: 0.12, gain: 0.7 },
    { freq: 580, decay: 0.07, gain: 0.25 }, // a touch of upper harmonic for crunch
  ],
  noiseModRatio: 0.04,
  noiseSeed: 23,
});

// ─── WAV writer ─────────────────────────────────────────────────────────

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
  console.log(
    `wrote ${path} (${samples.length} samples, ${(samples.length * 2 + 44).toLocaleString()} bytes)`,
  );
}
console.log(
  '\nDone. Synthesized voices in place. For higher-fidelity sounds, see',
  '\nscripts/source-anvil-sounds.md and drop replacements at the same paths.',
);
