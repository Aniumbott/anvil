import type { WeightUnit, DistanceUnit } from '@/lib/settings';

/**
 * Unit formatting and conversion utilities.
 *
 * All workout data is stored canonically in metric (kg for weight, meters
 * for distance, cm for height). Display layer converts to the user's
 * preferred unit on the way out via `useSettings().units`.
 *
 * Never round at storage time — round only at display.
 */

// ─── Conversion constants (high precision) ─────────────────────────────

const KG_PER_LB = 0.45359237;
const LB_PER_KG = 1 / KG_PER_LB; // ≈ 2.20462262
const KM_PER_MI = 1.609344;
const MI_PER_KM = 1 / KM_PER_MI; // ≈ 0.621371

// ─── Conversion ────────────────────────────────────────────────────────

export function kgToLb(kg: number): number {
  return kg * LB_PER_KG;
}

export function lbToKg(lb: number): number {
  return lb * KG_PER_LB;
}

export function mToKm(m: number): number {
  return m / 1000;
}

export function kmToMi(km: number): number {
  return km * MI_PER_KM;
}

export function miToKm(mi: number): number {
  return mi * KM_PER_MI;
}

export function mToMi(m: number): number {
  return kmToMi(mToKm(m));
}

// ─── Smart number formatting ───────────────────────────────────────────

/**
 * Round to the nearest 0.5 if the result is "close to half-step granularity"
 * (under 100), otherwise to the nearest integer. Trailing .0 is dropped.
 */
function smartRound(n: number): string {
  if (Number.isNaN(n)) return '0';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  let rounded: number;
  if (abs < 10) {
    // Show one decimal for very small weights (1.5 kg, 2.5 kg, etc.)
    rounded = Math.round(n * 10) / 10;
  } else if (abs < 100) {
    // Nearest 0.5 for mid-range
    rounded = Math.round(n * 2) / 2;
  } else {
    // Integer at higher weights
    rounded = Math.round(n);
  }
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
}

// ─── Weight formatting ─────────────────────────────────────────────────

export type FormatWeightOpts = {
  /** Include the unit label (default true). */
  withUnit?: boolean;
  /** Display bodyweight (0 kg) as "BW" rather than "0" (default true). */
  bodyweight?: boolean;
};

/**
 * Format a weight stored in kg to the user's preferred unit.
 * 70 kg with unit='lb' → "154.5 lb".
 */
export function formatWeight(
  kg: number,
  unit: WeightUnit,
  opts: FormatWeightOpts = {},
): string {
  const { withUnit = true, bodyweight = true } = opts;
  if (kg === 0 && bodyweight) return 'BW';
  const value = unit === 'lb' ? kgToLb(kg) : kg;
  const num = smartRound(value);
  return withUnit ? `${num} ${unit}` : num;
}

/**
 * Format the canonical kg value directly (no conversion). Useful for
 * places that always want to render in kg regardless of preference
 * (e.g. internal logs, AI prompts).
 */
export function formatKg(kg: number): string {
  if (kg === 0) return 'BW';
  return `${smartRound(kg)} kg`;
}

/**
 * Parse a user-entered weight in their preferred unit back to kg for
 * storage. Returns NaN if the input is unparseable.
 */
export function parseWeightToKg(input: string, unit: WeightUnit): number {
  const n = Number.parseFloat(input.trim());
  if (Number.isNaN(n)) return NaN;
  return unit === 'lb' ? lbToKg(n) : n;
}

// ─── Distance formatting ───────────────────────────────────────────────

export type FormatDistanceOpts = {
  /** Include the unit label (default true). */
  withUnit?: boolean;
  /** Precision in decimal places (default 2). */
  precision?: number;
};

/**
 * Format a distance stored in meters to the user's preferred unit (km/mi).
 * 5200 m with unit='mi' → "3.23 mi".
 */
export function formatDistance(
  meters: number,
  unit: DistanceUnit,
  opts: FormatDistanceOpts = {},
): string {
  const { withUnit = true, precision = 2 } = opts;
  const value = unit === 'mi' ? mToMi(meters) : mToKm(meters);
  const num = value.toFixed(precision);
  return withUnit ? `${num} ${unit}` : num;
}

/**
 * Parse a user-entered distance in their preferred unit back to meters
 * for storage. Returns NaN if unparseable.
 */
export function parseDistanceToMeters(input: string, unit: DistanceUnit): number {
  const n = Number.parseFloat(input.trim());
  if (Number.isNaN(n)) return NaN;
  return unit === 'mi' ? miToKm(n) * 1000 : n * 1000;
}

// ─── Height formatting ─────────────────────────────────────────────────

/**
 * Format a height stored in cm. If the user's weight preference is lb
 * (imperial), display as feet+inches; otherwise cm.
 *
 * 180 cm (metric) → "180 cm"
 * 180 cm (imperial) → "5'11""
 */
export function formatHeight(cm: number, weightUnit: WeightUnit): string {
  if (cm <= 0) return '—';
  if (weightUnit === 'lb') {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches - feet * 12);
    // Handle the carry case (11.5" rounds to 12")
    if (inches === 12) return `${feet + 1}'0"`;
    return `${feet}'${inches}"`;
  }
  return `${Math.round(cm)} cm`;
}

// ─── Unit label helpers ────────────────────────────────────────────────

/** The current weight unit label, useful as a y-axis label. */
export function weightUnitLabel(unit: WeightUnit): string {
  return unit;
}

/** The current distance unit label. */
export function distanceUnitLabel(unit: DistanceUnit): string {
  return unit;
}
