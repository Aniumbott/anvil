import type { Equipment } from '@/lib/types';
import type { EquipmentInfo } from './equipmentInfo';

/**
 * Machine equipment content. Imported and merged in `data/equipmentInfo.ts`.
 * Grounded in NSCA programming references and Hammer Strength / Cybex /
 * Life Fitness manufacturer specs.
 */

export const MACHINE_INFO: Partial<Record<Equipment, EquipmentInfo>> = {
  'smith-machine': {
    oneLiner: 'Barbell locked on vertical or near-vertical rails.',
    description:
      'A guided barbell that travels in a fixed plane, with hooks every few inches for self-spotting via a quick wrist rotation. Most commercial Smith machines are angled (7-15° off vertical) to match a natural press path, and counter-balanced to subtract 5-15 lb from the working load.',
    specs: [
      { label: 'Bar path', value: 'Fixed (linear)' },
      { label: 'Counterbalance', value: '−5 to −15 lb typical' },
      { label: 'Angle', value: '0° (true) or 7-15°' },
      { label: 'Self-spot', value: 'Wrist rotation lockout' },
    ],
    setupCues: [
      'Test the empty bar movement before loading — confirm which direction unhooks vs locks.',
      'For squats, foot position is what biases muscles: forward = posterior chain, under bar = quad.',
      'Track your effective load. The counterbalance changes the actual weight on the bar.',
    ],
    safetyNotes: [
      'On a true vertical Smith, never squat or deadlift heavy — your spine has to follow the rails, which is mechanically wrong.',
      'Use the safety stops below your bottom position for any press or squat.',
    ],
    pros: [
      'Self-spotting makes failure recoveries trivial.',
      'Great for high-rep accessory work without stabilizer fatigue.',
      'Lets bodybuilders chase pump without bar-path drift.',
    ],
    cons: [
      'Eliminates stabilizer training. Strength gains transfer less to free weights.',
      'Counterbalance and angle vary by brand — your numbers don\'t carry across gyms.',
      'Fixed path can force unnatural joint angles for some body types.',
    ],
    related: ['barbell', 'plates', 'machines'],
  },

  'hack-squat': {
    oneLiner: '45° plate-loaded sled with shoulder pads.',
    description:
      'You face away from the platform, shoulders under pads, feet on a footplate angled ~45°. The fixed path lets you load heavy without the balance demand of a barbell squat. Quad bias is high, particularly with feet placed low on the platform.',
    specs: [
      { label: 'Angle', value: '~45°' },
      { label: 'Load', value: 'Plate-loaded' },
      { label: 'Empty sled', value: '~40 - 80 lb' },
      { label: 'Feet placement', value: 'Low = quad · high = glute' },
    ],
    setupCues: [
      'Drive through the whole foot — heels lifting means the load is too high or stance too narrow.',
      'Brace before unracking. Lower with control to ~90° knee bend or just below.',
      'Don\'t lock knees at the top. Keep tension and reverse immediately.',
    ],
    safetyNotes: [
      'Set the safety catches at the depth you intend to hit, not below.',
      'Don\'t unrack a hack squat you haven\'t built up to. The descent is what catches lifters out.',
    ],
    pros: [
      'Lets you blast quads after a fatigued back limits squat depth.',
      'Lower spinal loading vs barbell squat at equal training stress.',
    ],
    cons: [
      'Fixed path doesn\'t fit every body. Knees can track outside feet for some lifters.',
      'Heavy reset/load time between sets.',
    ],
    related: ['leg-press', 'smith-machine', 'leg-extension'],
  },

  'leg-press': {
    oneLiner: 'Angled sled you push with both legs from a seated position.',
    description:
      'The seated/reclined position removes spinal loading, so very heavy training loads are possible. A 45° sled (most common) has the user reclined and pushing up-and-out. Horizontal cable-stack variants exist but train differently.',
    specs: [
      { label: 'Angle', value: '45° (sled) · 0° (cable)' },
      { label: 'Empty sled', value: '~70 - 100 lb' },
      { label: 'Increment', value: 'Plate-loaded' },
      { label: 'Foot position', value: 'High/low/wide/narrow biases' },
    ],
    setupCues: [
      'Feet shoulder-width as a default. High and wide for glute, low and narrow for quad.',
      'Lower until the lower back is just about to lift off the pad — that\'s your usable depth.',
      'Drive through heels and mid-foot. Pushing off the toes shifts load and risks knee strain.',
    ],
    safetyNotes: [
      'Always engage the safety handles before unracking. Knowing how to re-rack mid-set is non-negotiable.',
      'Stop short of full knee lockout to keep the joint healthy under heavy loads.',
      'Don\'t let knees collapse inward (valgus). Cue "knees out, push the platform."',
    ],
    pros: [
      'Very high load tolerance — handles 2-3× barbell squat loads safely.',
      'Spares the lower back. Great late in a session or in deloads.',
      'Easy to manipulate stance to bias different muscle groups.',
    ],
    cons: [
      'Posterior chain understimulated unless feet are placed high.',
      'Easy to add too much load relative to range — partial reps are the trap.',
    ],
    related: ['hack-squat', 'leg-extension', 'leg-curl'],
  },

  'leg-extension': {
    oneLiner: 'Seated machine with a roller pad across the shins.',
    description:
      'Open-kinetic-chain knee extension. Isolates the quadriceps with no contribution from glutes, hips, or back. The rectus femoris (only quad head crossing the hip) gets meaningful stimulus only when starting from a more upright seated position.',
    specs: [
      { label: 'Type', value: 'Pin- or plate-loaded' },
      { label: 'Pad position', value: 'Just above ankle' },
      { label: 'Pivot', value: 'Aligned with knee' },
      { label: 'ROM', value: '~90° to full extension' },
    ],
    setupCues: [
      'Align the machine pivot with your knee axis. Misalignment causes shear, not strength.',
      'Pad just above the ankle bones, not on top of the foot.',
      'Brief 1-2 sec hold at full lockout for VMO emphasis.',
      'Control the eccentric — lower to 90° in 2-3 seconds.',
    ],
    safetyNotes: [
      'Avoid heavy half-reps near lockout if you have a history of knee pain. Full ROM, lighter load.',
      'Not a primary leg builder — pair with a compound squat or press pattern.',
    ],
    pros: [
      'Isolates quads without any back/hip involvement.',
      'Effective tool for rehabbing patellar issues with progressive load.',
      'Useful as a pre-exhaust before squats or as a finisher.',
    ],
    cons: [
      'Non-functional — no analog in athletic movement.',
      'Heavy loading near terminal extension can stress the patellar tendon.',
    ],
    related: ['leg-curl', 'leg-press', 'hack-squat'],
  },

  'leg-curl': {
    oneLiner: 'Knee-flexion machine: lying, seated, or standing.',
    description:
      'Isolates the hamstrings by bending the knee against resistance. Lying (prone) variants bias the long head; seated variants stretch the hamstrings under load (longer muscle length = strong hypertrophy stimulus per recent literature).',
    specs: [
      { label: 'Variants', value: 'Lying · seated · standing' },
      { label: 'Type', value: 'Pin- or plate-loaded' },
      { label: 'Pad', value: 'Behind ankle' },
      { label: 'Pivot', value: 'Aligned with knee' },
    ],
    setupCues: [
      'Lying: keep hips pressed into the pad — anti-extension cue prevents arching to "cheat" reps.',
      'Seated: knee should pivot at the same axis as the machine. Adjust seat depth carefully.',
      'Point toes for gastrocnemius contribution; dorsiflex (toes up) for pure hamstring isolation.',
      'Pause at full flexion. Long pauses build the bottom of the curve.',
    ],
    safetyNotes: [
      'Hamstrings cramp easily under deep flexion at high loads. Build up volume gradually.',
      'Don\'t pair max-effort leg curls with heavy deadlifts on the same day — recovery becomes the limit.',
    ],
    pros: [
      'Essential for hamstring development beyond what hinges alone provide.',
      'Seated variant trains the hamstrings at the long muscle length — strong hypertrophy driver.',
    ],
    cons: [
      'Single-joint, single-plane — not a strength lift.',
      'Some lying machines force an awkward hip angle. Try before loading heavy.',
    ],
    related: ['leg-extension', 'ghr-bench', 'back-extension-bench'],
  },

  'pec-deck': {
    oneLiner: 'Seated chest fly machine with two pivoting arms.',
    description:
      'A horizontal-plane chest isolator. Arms swing inward against resistance, mimicking a dumbbell fly with a fixed path. Some have elbow pads (allowing a "butterfly" pattern) and some have hand grips at the end of each arm.',
    specs: [
      { label: 'Pattern', value: 'Horizontal adduction' },
      { label: 'Variants', value: 'Elbow-pad · hand-grip' },
      { label: 'Type', value: 'Pin- or plate-loaded' },
      { label: 'Bias', value: 'Pec major (sternal head)' },
    ],
    setupCues: [
      'Seat height: arms parallel to the floor when grips are at full external position.',
      'Don\'t shrug. Pull shoulder blades down and back, hold them there for the whole set.',
      'Stop the concentric just before grips touch — peak tension is in the middle of the range, not the lockout.',
    ],
    safetyNotes: [
      'Start with a moderate load to set the range of motion. Excessive stretch beyond comfort risks the anterior shoulder capsule.',
      'Avoid bouncing out of the stretched position. Pause briefly, then drive in.',
    ],
    pros: [
      'Isolates the pec without triceps fatigue.',
      'Great finisher after pressing or as a pre-exhaust before bench.',
      'Constant tension — feels different than free-weight flyes.',
    ],
    cons: [
      'Fixed path can pinch some shoulders. Try light first.',
      'Inferior to free flyes for stabilizer training.',
    ],
    related: ['cables', 'chest-press-machine', 'dumbbells'],
  },

  'lat-pulldown': {
    oneLiner: 'Cable station with overhead pulley and thigh pad.',
    description:
      'Seated under a high pulley, feet on the floor or thighs locked under a pad, you pull a bar (or handles) down to about clavicle level. Different attachments and grip widths shift emphasis between lats, biceps, and upper back.',
    specs: [
      { label: 'Pulley', value: 'High (overhead)' },
      { label: 'Type', value: 'Pin-loaded stack' },
      { label: 'Attachments', value: 'Wide · close · neutral · single' },
      { label: 'Thigh pad', value: 'Adjustable' },
    ],
    setupCues: [
      'Set the thigh pad snug — you should not lift off the seat at lockout.',
      'Lean back ~15-20°, chest up. Pull the bar to the upper chest, not the chin.',
      'Drive elbows down and slightly back, not just "pull with hands."',
      'Slow eccentric — let the stretch build. 2-3 second negative is gold.',
    ],
    safetyNotes: [
      'Don\'t pull behind the neck. The mechanical disadvantage and shoulder stress aren\'t worth the marginal lat activation.',
      'Lighten the load if you have to stand to lift the stack. Use what your muscles can pull seated.',
    ],
    pros: [
      'Lets beginners train the vertical pull pattern long before a bodyweight pull-up is possible.',
      'Easy to manipulate load and ROM for high-volume hypertrophy work.',
      'Wide attachment selection covers every grip and angle.',
    ],
    cons: [
      'Doesn\'t fully replicate the demand of a pull-up.',
      'Easy to use momentum (leg drive, body swing) and cheat reps.',
    ],
    related: ['seated-row-machine', 'cables', 'pull-up-bar'],
  },

  'seated-row-machine': {
    oneLiner: 'Cable row station: chest pad and a horizontal pulley.',
    description:
      'A seated horizontal-pulling station, usually with a chest pad to prevent torso rocking. Wide range of attachments — V-handle (neutral, biceps-dominant), wide bar (rear delts), single handle (unilateral). Some machines are plate-loaded "iso-lateral" designs (Hammer Strength) where each arm is independent.',
    specs: [
      { label: 'Pulley', value: 'Mid / horizontal' },
      { label: 'Types', value: 'Cable · pin-loaded · plate-loaded' },
      { label: 'Attachments', value: 'V · wide · single · neutral' },
      { label: 'Chest pad', value: 'Adjustable / fixed' },
    ],
    setupCues: [
      'Chest stays planted on the pad. If you have to lean back, the load is too heavy.',
      'Pull elbows past the torso — squeeze the shoulder blades hard at lockout.',
      'For lats, pull lower (to ribs). For rear delts and rhomboids, pull higher (to nipple line) with flared elbows.',
      'Iso-lateral plate-loaded: train weak side first, match reps on the strong side.',
    ],
    safetyNotes: [
      'Don\'t snap into stretched lockouts. Control the eccentric.',
      'Adjust seat height so the handle clears your knees on the return.',
    ],
    pros: [
      'Trains the horizontal pull without spinal loading from a bent-over row.',
      'Chest pad allows pure focus on the upper back without low-back fatigue.',
      'Iso-lateral variants expose left-right strength gaps.',
    ],
    cons: [
      'Stabilizer demand is low compared to a barbell row.',
      'Cable stacks max out below what some lifters need.',
    ],
    related: ['cables', 'lat-pulldown', 'machines'],
  },

  'chest-press-machine': {
    oneLiner: 'Seated press machine for horizontal chest work.',
    description:
      'Mimics a bench press in a stabilized, seated posture. Plate-loaded iso-lateral (Hammer Strength) variants give each arm independence and a natural arcing path. Pin-loaded variants are faster to set up but more constrained.',
    specs: [
      { label: 'Pattern', value: 'Horizontal press' },
      { label: 'Types', value: 'Pin · plate-loaded · iso-lateral' },
      { label: 'Adjustments', value: 'Seat height · handle width' },
      { label: 'Bias', value: 'Pec major + triceps' },
    ],
    setupCues: [
      'Seat height should put the handles in line with mid-chest at the start position.',
      'Press with elbows tracking ~45-60° from torso — not flared at 90°.',
      'For mass: full ROM with a brief 1-sec pause at chest height. For peak contraction: stop short of lockout.',
    ],
    safetyNotes: [
      'On iso-lateral, never sit with weight that you can\'t handle one-armed — if one side gives, you\'re stuck.',
      'Don\'t fully lock elbows under heavy load — bleeds tension and stresses joints.',
    ],
    pros: [
      'Excellent for high-volume work without bench press setup time.',
      'Great option when shoulders complain about free-weight bench.',
      'Iso-lateral fixes asymmetries that the barbell hides.',
    ],
    cons: [
      'Less stabilizer demand than bench press.',
      'Fixed arc may not match every lifter\'s shoulder anatomy.',
    ],
    related: ['pec-deck', 'shoulder-press-machine', 'bench'],
  },

  'shoulder-press-machine': {
    oneLiner: 'Seated overhead press in a stabilized frame.',
    description:
      'A seated vertical press. The backrest stabilizes the spine, so the focus is purely on shoulder pressing strength. Iso-lateral variants are common (each arm pressed independently). Some allow neutral grip — easier on the shoulders than pronated.',
    specs: [
      { label: 'Pattern', value: 'Vertical press' },
      { label: 'Types', value: 'Pin · plate-loaded · iso-lateral' },
      { label: 'Grip', value: 'Pronated or neutral' },
      { label: 'Bias', value: 'Front + side delts, triceps' },
    ],
    setupCues: [
      'Seat height: handles at shoulder or just below at the start.',
      'Brace the core hard — don\'t let the lower back arch off the pad.',
      'Press up and slightly together, not straight up. Stop just shy of lockout.',
    ],
    safetyNotes: [
      'If pronated grip aggravates the shoulder, use neutral grip variants exclusively. No prize for grinding pain.',
      'Watch for elbow flare past 90° — pull elbows slightly forward.',
    ],
    pros: [
      'Allows heavy vertical pressing without standing balance demand.',
      'Neutral-grip versions are shoulder-friendly for many lifters.',
      'Iso-lateral catches strength asymmetries fast.',
    ],
    cons: [
      'Trains the press but not the core stabilization a standing OHP demands.',
      'Some machines have an awkwardly steep angle — not a true vertical press.',
    ],
    related: ['chest-press-machine', 'dumbbells', 'barbell'],
  },

  'preacher-bench': {
    oneLiner: 'Angled pad that fixes the upper arm during curls.',
    description:
      'A vertical or slightly angled pad supports the triceps and shoulders, eliminating the ability to swing or use body English. Forces strict biceps work. Pairs with an EZ bar, straight bar, dumbbells, or a dedicated preacher curl machine.',
    specs: [
      { label: 'Pad angle', value: '60-85° (more upright = harder)' },
      { label: 'Use with', value: 'EZ bar · barbell · dumbbells · machine' },
      { label: 'Bias', value: 'Brachialis · biceps short head' },
      { label: 'Adjustability', value: 'Seat or pad height' },
    ],
    setupCues: [
      'Sit so your armpits are seated on top of the pad — not your elbows.',
      'Lower under control to just shy of full extension. Don\'t fully straighten the arm under load (elbow joint stress).',
      'Use an EZ bar for wrist comfort. Straight bar shifts emphasis but bothers many wrists.',
    ],
    safetyNotes: [
      'Don\'t bounce out of the bottom. Strict, controlled, eccentric-focused reps.',
      'Slow eccentric is the prize here — preacher curls expose elbow weaknesses if rushed.',
    ],
    pros: [
      'Removes cheating completely. The biceps do the work.',
      'Strong stimulus to the lower biceps and brachialis at long muscle length.',
    ],
    cons: [
      'Bottom-range stress on elbow joint at heavy loads.',
      'Single-joint accessory — not a foundational pattern.',
    ],
    related: ['ez-bar', 'dumbbells', 'cables'],
  },

  'ghr-bench': {
    oneLiner: 'Glute-ham raise bench: foot plate, knee pads, hip pad.',
    description:
      'A specialized hamstring developer. Feet are anchored under rollers against a footplate, knees padded, hips on a thigh pad. The lifter performs knee-flexion and hip-extension combined — the hamstrings are loaded as both a knee flexor and a hip extensor simultaneously.',
    specs: [
      { label: 'Movement', value: 'Combined knee + hip' },
      { label: 'Adjustments', value: 'Footplate · pad position' },
      { label: 'Bias', value: 'Hamstrings (both heads) + glutes' },
      { label: 'Load', value: 'Bodyweight + held weight' },
    ],
    setupCues: [
      'Adjust pad position so the knees just hang off the front edge.',
      'Initiate the lift with hip extension, finish with knee flexion at the top.',
      'Eccentric is the key — lower in 3-5 seconds even on bodyweight reps.',
      'Hold a plate to your chest once 8-10 strict bodyweight reps are easy.',
    ],
    safetyNotes: [
      'Hamstrings cramp easily on this movement. Warm up well.',
      'Do not add load until bodyweight is fully controlled — these are brutal at the bottom range.',
    ],
    pros: [
      'One of the most effective hamstring builders that exists.',
      'Trains the hamstrings as both knee flexors and hip extensors — full-function strengthening.',
      'Strong injury-prevention tool for sprinters and field-sport athletes.',
    ],
    cons: [
      'Steep learning curve. Most people can\'t do one cleanly for months.',
      'Rare to find in commercial gyms.',
    ],
    related: ['leg-curl', 'back-extension-bench', 'bodyweight'],
  },

  'back-extension-bench': {
    oneLiner: 'Angled bench (usually 45°) for hip + spinal extension.',
    description:
      'Hip pad supports the front of the thighs, ankle rollers anchor the feet behind. The lifter bends forward from the hip and extends back up. Cueing matters: rounding the spine and re-extending bias the spinal erectors; keeping a neutral spine and hinging at the hip biases the glutes and hamstrings.',
    specs: [
      { label: 'Angle', value: '45° most common; 90° (horizontal) variant' },
      { label: 'Pad', value: 'Hip / thigh' },
      { label: 'Bias (hip hinge)', value: 'Glutes · hamstrings' },
      { label: 'Bias (spine flex)', value: 'Erectors' },
    ],
    setupCues: [
      'Hip crease just above the front edge of the pad — too low limits ROM, too high pinches.',
      'For glute/ham emphasis: neutral spine, hinge at the hip, squeeze glutes at the top.',
      'For erector emphasis: round down, extend back up. Lighter loads, controlled tempo.',
      'Hold a plate at the chest for added load. Don\'t hyperextend past horizontal at the top.',
    ],
    safetyNotes: [
      'Never hyperextend hard — bringing the spine past neutral under load is what hurts people.',
      'If you\'re cycling heavy deadlifts, keep back-extension volume conservative.',
    ],
    pros: [
      'Excellent posterior-chain accessory.',
      'Spinal-erector endurance is a strong correlate of pull-strength longevity.',
      'Pad supports the load so it\'s spine-friendly when cued well.',
    ],
    cons: [
      'Easy to hyperextend if form drifts.',
      'Effect depends entirely on cueing — same machine, very different exercise.',
    ],
    related: ['ghr-bench', 'leg-curl', 'barbell'],
  },

  'calf-raise-machine': {
    oneLiner: 'Standing or seated calf machine with shoulder or knee pads.',
    description:
      'Standing variants (shoulder pads) load the gastrocnemius — the bi-articular calf muscle that crosses the knee. Seated variants (knee pads, weight on the thighs) take the gastrocnemius out of play and isolate the soleus, which lies underneath.',
    specs: [
      { label: 'Standing bias', value: 'Gastrocnemius (knee straight)' },
      { label: 'Seated bias', value: 'Soleus (knee bent)' },
      { label: 'Types', value: 'Pin · plate-loaded · Smith' },
      { label: 'Step block', value: 'Allows full stretch ROM' },
    ],
    setupCues: [
      'Balls of feet on the platform, full heel drop into stretch every rep.',
      'Pause 1-2 seconds at peak contraction — calves respond to time under tension.',
      'Slow eccentric (3+ seconds). The stretched position is where growth happens.',
    ],
    safetyNotes: [
      'Don\'t bounce in the stretched position. Achilles strains come from heavy bouncing.',
      'Build up tonnage gradually — calves recover well but cramping is common.',
    ],
    pros: [
      'Calves need direct work — incidental volume from walking doesn\'t cut it.',
      'Stand + seated covers both major calf muscles.',
      'High-rep tolerance: 15-30 rep sets work well.',
    ],
    cons: [
      'Easy to half-rep. Track ROM, not just load.',
      'Slow gains in this muscle group — patience required.',
    ],
    related: ['leg-press', 'smith-machine', 'plates'],
  },

  machines: {
    oneLiner: 'Catchall for fixed-path resistance machines.',
    description:
      'Selectorized (pin-loaded) and plate-loaded machines beyond the named categories — ab crunch, hip abduction/adduction, glute kickback, assisted pull-up, reverse hyper, etc. Each station guides the user along a predetermined path with adjustable resistance.',
    specs: [
      { label: 'Type', value: 'Pin · plate · cable' },
      { label: 'Path', value: 'Fixed' },
      { label: 'Examples', value: 'Glute kickback · ab crunch · hip ab/ad' },
      { label: 'Setup', value: 'Adjust seat, pad, range' },
    ],
    setupCues: [
      'Set the pivot of the machine in line with your joint. Misalignment = wasted work and joint stress.',
      'Use the machine\'s listed pad position scale — repeatable settings = repeatable progress.',
      'Treat machines as accessories, not foundations. Pair with free-weight compounds.',
    ],
    safetyNotes: [
      'Read the diagram once if the station is new. Wrong direction = sudden eccentric overload.',
      'Don\'t train near max effort on novel machines. Build technique at moderate loads first.',
    ],
    pros: [
      'Lower stabilizer demand allows full focus on the target muscle.',
      'Easy to set up and progress in fixed increments.',
      'Safer for high-rep failure work than free weights.',
    ],
    cons: [
      'Limited transfer to athletic and free-weight performance.',
      'Each gym has different brands — your numbers don\'t travel.',
    ],
    related: ['cables', 'smith-machine', 'pec-deck'],
  },
};
