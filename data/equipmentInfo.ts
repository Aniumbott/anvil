import type { Equipment } from '@/lib/types';
import { FREE_WEIGHT_INFO } from './equipmentInfoFreeWeights';
import { MACHINE_INFO } from './equipmentInfoMachines';
import { BODYWEIGHT_INFO } from './equipmentInfoBodyweight';

/**
 * Rich descriptions for every equipment slug. Powers the equipment detail
 * page (`app/library/equipment/[slug].tsx`).
 *
 * Content is grounded in IPF/IWF technical rules (barbell, plates),
 * StrongFirst kettlebell standards, NSCA Essentials of Strength Training,
 * Renaissance Periodization equipment guides, and Rogue / Eleiko /
 * Hammer Strength / Cybex manufacturer specs. Not cited in the UI by
 * design — the app is the product, not a textbook.
 *
 * Entries are split into three sibling files for navigability:
 *   - equipmentInfoFreeWeights.ts (6 entries)
 *   - equipmentInfoMachines.ts (15 entries)
 *   - equipmentInfoBodyweight.ts (cables, bodyweight, accessories, other)
 */

/**
 * A spec row in the equipment hero strip.
 *
 * Three shapes:
 *   - text-only: `{ label, value }` — descriptive (length, angles, types, etc.)
 *   - single weight: `{ label, kg }` — formatted with user's preferred unit
 *   - weight range: `{ label, minKg, maxKg }` — formatted as a range
 *
 * Length values stay as text since they typically include both units already
 * (e.g. "~63 cm / 25 in inner") and aren't tied to the kg/lb preference.
 */
export type Spec =
  | { label: string; value: string }
  | { label: string; kg: number }
  | { label: string; minKg: number; maxKg: number };

export type EquipmentInfo = {
  /** One-sentence "what it is", under ~60 chars. */
  oneLiner: string;
  /** 2-3 sentence overview. */
  description: string;
  /** Tabular stats shown in the hero strip. */
  specs: Spec[];
  /** Setup and form cues. 3-5 short bullets. */
  setupCues: string[];
  /** Safety notes. 2-3 short bullets. */
  safetyNotes: string[];
  /** Strengths. 3-4 short bullets. */
  pros: string[];
  /** Trade-offs. 2-3 short bullets. */
  cons: string[];
  /** Closely related equipment, for cross-links. */
  related: Equipment[];
};

export const EQUIPMENT_INFO: Record<Equipment, EquipmentInfo> = {
  ...FREE_WEIGHT_INFO,
  ...MACHINE_INFO,
  ...BODYWEIGHT_INFO,
} as Record<Equipment, EquipmentInfo>;
