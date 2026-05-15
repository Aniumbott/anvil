import type { Equipment } from '@/lib/types';
import type { EquipmentInfo } from './equipmentInfo';

/**
 * Free-weight equipment content. Imported and merged in `data/equipmentInfo.ts`.
 * Grounded in IPF/IWF technical rules and Rogue/Eleiko manufacturer specs.
 */

export const FREE_WEIGHT_INFO: Partial<Record<Equipment, EquipmentInfo>> = {
  barbell: {
    oneLiner: 'Long steel bar loaded with plates on both ends.',
    description:
      'The standard tool of strength training. A men\'s Olympic bar is 20 kg / 45 lb and 2.2 m long, with 50 mm rotating sleeves that fit Olympic plates. Bars vary by stiffness (power bars vs Olympic weightlifting bars) and knurl aggressiveness.',
    specs: [
      { label: 'Men\'s bar', value: '20 kg · 45 lb' },
      { label: 'Women\'s bar', value: '15 kg · 33 lb' },
      { label: 'Length', value: '2.2 m / 7.2 ft' },
      { label: 'Sleeve diameter', value: '50 mm' },
    ],
    setupCues: [
      'Center the bar in the rack/sleeves before every set — uneven loading bites hard at heavy weights.',
      'Use the knurl rings as grip reference: same hand spacing every rep keeps the bar path honest.',
      'For pressing, set hands so forearms are vertical at the bottom — neither flared nor tucked beyond that.',
      'For pulling, set the bar over mid-foot at start. The bar should travel in a straight vertical line.',
    ],
    safetyNotes: [
      'Always use collars on serious sets. An unbalanced plate slide can drop one side instantly.',
      'Bench press without a spotter? Use safety pins set just below your chest, or skip the lift.',
      'Step into and out of a loaded bar with deliberate symmetry — never tilt it onto one foot.',
    ],
    pros: [
      'Allows the heaviest absolute loads of any tool.',
      'Trains stabilizers via free movement in all planes.',
      'Calibrated weights make progress measurable to 0.5 kg / 1 lb.',
      'Same tool covers squat, bench, deadlift, press, row, clean, snatch.',
    ],
    cons: [
      'Skill investment: form mistakes accumulate fast and can injure.',
      'Needs a rack, plates, and floor space.',
      'No safety net — a failed rep is your problem alone.',
    ],
    related: ['plates', 'bench', 'smith-machine', 'trap-bar'],
  },

  dumbbells: {
    oneLiner: 'Short bar with weights on both ends, one per hand.',
    description:
      'The most versatile tool in the gym. Each hand moves independently, exposing strength asymmetries and freeing the wrist to rotate naturally. Available as fixed-weight pairs (1-200 lb) or adjustable handles where plates load on.',
    specs: [
      { label: 'Common range', value: '1 - 200 lb · 0.5 - 90 kg' },
      { label: 'Increments', value: '2.5 / 5 lb · 1 / 2.5 kg' },
      { label: 'Grip', value: '32 - 35 mm' },
      { label: 'Types', value: 'Hex · round · adjustable' },
    ],
    setupCues: [
      'Kick the dumbbells onto your thighs first when pressing seated — never reverse-curl them up cold.',
      'Match your grip angle to the lift: neutral for hammer curls, supinated for biceps, pronated for rows.',
      'For unilateral work, brace the non-working side hard — it\'s anti-rotation training in disguise.',
      'Control the eccentric. Most dumbbell injuries happen on the way down, not the way up.',
    ],
    safetyNotes: [
      'Use plate clamps or collars on adjustable dumbbells. Loose plates near your face is bad.',
      'On heavy pressing, have a spotter or know the kick-back drop technique to your sides.',
      'Don\'t deadlift hex-head dumbbells off carpet — they roll and crush toes.',
    ],
    pros: [
      'Greater range of motion than barbell on most pressing patterns.',
      'Exposes and corrects left-right strength imbalances.',
      'Forgiving on wrists and shoulders thanks to natural rotation.',
      'Doesn\'t require a rack or partner.',
    ],
    cons: [
      'Top-end loads cap below barbell — getting heavy DBs into position is the limit.',
      'A pair of every increment 5-100 lb is expensive and space-hungry.',
    ],
    related: ['bench', 'kettlebells', 'bands'],
  },

  'ez-bar': {
    oneLiner: 'Cambered curl bar with angled grip positions.',
    description:
      'A 1.2 m bar with two zigzag bends near the grips, letting wrists supinate at ~30-45° instead of full supination. Easier on the wrists and elbows during curls and skullcrushers. Typically 5-9 kg / 12-20 lb empty.',
    specs: [
      { label: 'Length', value: '~1.2 m / 47 in' },
      { label: 'Weight (empty)', value: '5 - 9 kg · 12 - 20 lb' },
      { label: 'Grip angles', value: '~30° and ~45°' },
      { label: 'Sleeve', value: 'Olympic or standard' },
    ],
    setupCues: [
      'Use the inner (steeper) bends for shorter levers — usually feels best for curls.',
      'Use the outer (shallower) bends for triceps work or upright rows.',
      'Don\'t death-grip. Light grip pressure encourages cleaner biceps recruitment.',
    ],
    safetyNotes: [
      'Skullcrushers: lower past the forehead toward the top of the head to keep tension on triceps and reduce elbow stress.',
      'Add small collars even for "light" curl sets — plates clinking up and down add wear.',
    ],
    pros: [
      'Wrist-friendly angles for elbow-flexion and extension work.',
      'Cheaper and lighter than a full barbell — easy home gym addition.',
    ],
    cons: [
      'Limited to accessory work. Not suitable for heavy compound lifts.',
      'Bar weight is non-standard — log carefully if tracking total volume.',
    ],
    related: ['barbell', 'preacher-bench', 'dumbbells'],
  },

  'trap-bar': {
    oneLiner: 'Hexagonal frame you step inside, with neutral-grip handles.',
    description:
      'Also called the hex bar. The hexagonal frame surrounds the lifter so the load sits at the body\'s center of mass rather than in front, reducing lumbar shear vs a conventional deadlift. Often has high and low handles (a "flip" frame).',
    specs: [
      { label: 'Weight (empty)', value: '20 - 34 kg · 45 - 75 lb' },
      { label: 'Frame width', value: '~63 cm / 25 in inner' },
      { label: 'Handle types', value: 'Low · high (flip frame)' },
      { label: 'Grip', value: 'Neutral, parallel' },
    ],
    setupCues: [
      'Step into the center, feet under hips, handles at mid-thigh.',
      'Set the back like a conventional deadlift — chest up, shoulders just ahead of the bar.',
      'High handles = shorter pull, more quad. Low handles = longer pull, more hip.',
      'Drive the floor away. The neutral grip lets you focus on leg drive without worrying about bar path.',
    ],
    safetyNotes: [
      'A bent-elbow lockout is a tear waiting to happen. Lock elbows hard before initiating the pull.',
      'Don\'t shrug at the top — load up, lock out hips, set down. Trap bar shrugs are a separate exercise.',
    ],
    pros: [
      'Easier to learn than a conventional deadlift.',
      'Less spinal loading at equivalent weights.',
      'Excellent for athletic-development carries and farmer\'s walks.',
    ],
    cons: [
      'Frame takes up floor space and is awkward to store.',
      'Doesn\'t transfer perfectly to barbell deadlift technique.',
    ],
    related: ['barbell', 'plates', 'dumbbells'],
  },

  kettlebells: {
    oneLiner: 'Cast iron bell with a thick handle on top.',
    description:
      'A Russian implement designed to be swung, snatched, and pressed ballistically. The offset center of mass below the handle creates rotational challenges that dumbbells don\'t. Hardstyle competition bells (red 16 kg, blue 24 kg, green 32 kg) share identical external dimensions.',
    specs: [
      { label: 'Pood (Russian)', value: '~16 kg / 35 lb' },
      { label: 'Common range', value: '4 - 48 kg · 9 - 105 lb' },
      { label: 'Increments', value: '4 kg / 8 lb typical' },
      { label: 'Grip', value: '35 mm handle' },
    ],
    setupCues: [
      'For swings, hike the bell back like a football snap, then drive the hips forward — the arms are passive.',
      'For presses and goblet squats, the bell rests on the back of the wrist, not gripped white-knuckle.',
      'Chalk helps once your hands warm up. A slick handle on a snatch is a wrist hazard.',
    ],
    safetyNotes: [
      'Swing and snatch outdoors or on rubber. A slip can launch the bell across the room.',
      'Don\'t fight a bad swing rep — release it forward into open space, never try to save it.',
      'Build to two-handed swings before single-arm. The asymmetric load is hard on the spine before you\'re ready.',
    ],
    pros: [
      'Ballistic patterns develop hip power that grinding lifts don\'t.',
      'Single-implement total-body workouts (swings, snatches, get-ups, presses).',
      'Compact storage relative to dumbbell pairs.',
    ],
    cons: [
      'Steep skill curve — swings and snatches take real coaching to learn.',
      'Fixed increments mean awkward jumps (often 4 kg / 8 lb).',
    ],
    related: ['dumbbells', 'bodyweight', 'medicine-ball'],
  },

  plates: {
    oneLiner: 'Discs that load onto a barbell, dumbbell, or sled.',
    description:
      'Olympic plates have a 50 mm center hole and come in iron, steel, or rubber-coated (bumper) variants. Competition bumpers from 10-25 kg share the same 450 mm diameter so the bar height is consistent regardless of load. Smaller "change" plates are thinner.',
    specs: [
      { label: 'Kg increments', value: '1.25 · 2.5 · 5 · 10 · 15 · 20 · 25' },
      { label: 'Lb increments', value: '2.5 · 5 · 10 · 25 · 35 · 45' },
      { label: 'Diameter (45 lb)', value: '450 mm / 17.7 in' },
      { label: 'Center hole', value: '50 mm' },
    ],
    setupCues: [
      'Load symmetrically and from inside-out — heaviest plate nearest the collar, then descending.',
      'Bumpers absorb dropped loads cleanly. Iron plates on dropped bars chip and crack.',
      'For micro-loading, use 0.5-1 kg / 1.25 lb fractional plates — the difference between stalling and grinding through.',
    ],
    safetyNotes: [
      'Always pair plates side-to-side. A single plate per side flips the bar instantly.',
      'Don\'t walk past a loaded bar on a thin foot deadlift platform — toe meets steel.',
      'Use collars on every set above empty bar. Always.',
    ],
    pros: [
      'Granularity: load any weight from empty bar to gym max in small steps.',
      'Bumpers enable the Olympic lifts indoors safely.',
    ],
    cons: [
      'Bumpers are space-hungry — full diameter at every weight.',
      'Mixed iron + bumper sets create uneven bar heights, complicating cleans.',
    ],
    related: ['barbell', 'trap-bar', 'dumbbells'],
  },
};
