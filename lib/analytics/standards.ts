import type { MuscleGroup } from '@/lib/types';

/**
 * Strength standards — estimated 1RM expressed as multiples of bodyweight.
 *
 * Approximated from Symmetric Strength / Strength Level public averages for
 * untrained → elite barbell lifters. Treat the numbers as ballpark, not
 * authoritative. Phase 7.next will let users override per their federation.
 *
 * Five bands: novice → beginner → intermediate → advanced → elite.
 * Each band's value is the LOWER bound for that tier. The user's estimated
 * 1RM / bodyweight ratio is matched against the bands to derive their level.
 */

export type StrengthLevel =
  | 'untrained'
  | 'novice'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'elite';

export const STRENGTH_LEVEL_LABELS: Record<StrengthLevel, string> = {
  untrained: 'Untrained',
  novice: 'Novice',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  elite: 'Elite',
};

type StandardBands = {
  // bodyweight multiples per tier (lower bound)
  novice: number;
  beginner: number;
  intermediate: number;
  advanced: number;
  elite: number;
};

/** Per-exercise, per-gender bodyweight-multiple bands. */
export const STRENGTH_STANDARDS: Record<
  string,
  { male: StandardBands; female: StandardBands }
> = {
  'barbell-bench-press': {
    male: { novice: 0.5, beginner: 0.75, intermediate: 1.0, advanced: 1.5, elite: 2.0 },
    female: { novice: 0.25, beginner: 0.4, intermediate: 0.65, advanced: 0.95, elite: 1.25 },
  },
  'back-squat': {
    male: { novice: 0.75, beginner: 1.25, intermediate: 1.75, advanced: 2.25, elite: 3.0 },
    female: { novice: 0.5, beginner: 0.85, intermediate: 1.25, advanced: 1.7, elite: 2.25 },
  },
  'conventional-deadlift': {
    male: { novice: 1.0, beginner: 1.5, intermediate: 2.0, advanced: 2.5, elite: 3.0 },
    female: { novice: 0.6, beginner: 1.0, intermediate: 1.4, advanced: 1.9, elite: 2.5 },
  },
  'overhead-press': {
    male: { novice: 0.35, beginner: 0.5, intermediate: 0.7, advanced: 1.0, elite: 1.25 },
    female: { novice: 0.2, beginner: 0.3, intermediate: 0.45, advanced: 0.65, elite: 0.85 },
  },
  'barbell-row': {
    male: { novice: 0.5, beginner: 0.75, intermediate: 1.0, advanced: 1.35, elite: 1.7 },
    female: { novice: 0.3, beginner: 0.5, intermediate: 0.7, advanced: 0.95, elite: 1.25 },
  },
};

export function hasStandardsFor(exerciseRef: string): boolean {
  return exerciseRef in STRENGTH_STANDARDS;
}

export function deriveLevel(
  estimated1RM: number,
  bodyweightKg: number,
  exerciseRef: string,
  gender: 'male' | 'female',
): StrengthLevel {
  const std = STRENGTH_STANDARDS[exerciseRef]?.[gender];
  if (!std || bodyweightKg <= 0) return 'untrained';
  const ratio = estimated1RM / bodyweightKg;
  if (ratio >= std.elite) return 'elite';
  if (ratio >= std.advanced) return 'advanced';
  if (ratio >= std.intermediate) return 'intermediate';
  if (ratio >= std.beginner) return 'beginner';
  if (ratio >= std.novice) return 'novice';
  return 'untrained';
}

// ─── RP volume landmarks per muscle group ───────────────────────────
//
// MEV = Minimum Effective Volume (weekly sets that produce growth)
// MAV = Maximum Adaptive Volume (peak sets/week that drive growth)
// MRV = Maximum Recoverable Volume (more = overtrain)
//
// Source: Renaissance Periodization volume landmark series. Reasonable
// generic numbers — RP themselves note these are starting points.
export type VolumeLandmark = {
  mev: number;
  mav: number;
  mrv: number;
};

export const VOLUME_LANDMARKS: Partial<Record<MuscleGroup, VolumeLandmark>> = {
  chest: { mev: 8, mav: 16, mrv: 22 },
  'upper-back': { mev: 10, mav: 18, mrv: 25 },
  lats: { mev: 10, mav: 18, mrv: 25 },
  traps: { mev: 6, mav: 14, mrv: 20 },
  'front-delts': { mev: 6, mav: 14, mrv: 18 },
  'side-delts': { mev: 8, mav: 16, mrv: 22 },
  'rear-delts': { mev: 6, mav: 14, mrv: 20 },
  biceps: { mev: 6, mav: 14, mrv: 20 },
  triceps: { mev: 6, mav: 14, mrv: 18 },
  forearms: { mev: 0, mav: 8, mrv: 12 },
  quads: { mev: 8, mav: 16, mrv: 22 },
  hamstrings: { mev: 4, mav: 12, mrv: 18 },
  glutes: { mev: 0, mav: 12, mrv: 16 },
  calves: { mev: 8, mav: 16, mrv: 20 },
  abs: { mev: 0, mav: 16, mrv: 25 },
  'lower-back': { mev: 0, mav: 6, mrv: 10 },
};

/** Find the band the user's weekly set count falls into. */
export type VolumeBand = 'below-mev' | 'in-mev-to-mav' | 'optimal' | 'in-mav-to-mrv' | 'above-mrv';

export function deriveVolumeBand(weeklySets: number, lm: VolumeLandmark): VolumeBand {
  if (weeklySets < lm.mev) return 'below-mev';
  if (weeklySets < (lm.mev + lm.mav) / 2) return 'in-mev-to-mav';
  if (weeklySets <= lm.mav) return 'optimal';
  if (weeklySets < lm.mrv) return 'in-mav-to-mrv';
  return 'above-mrv';
}

export const VOLUME_BAND_LABELS: Record<VolumeBand, string> = {
  'below-mev': 'Below MEV',
  'in-mev-to-mav': 'Growing',
  optimal: 'Optimal',
  'in-mav-to-mrv': 'Peaking',
  'above-mrv': 'Above MRV',
};
