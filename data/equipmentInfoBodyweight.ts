import type { Equipment } from '@/lib/types';
import type { EquipmentInfo } from './equipmentInfo';

/**
 * Cables, bodyweight, accessories, and the "other" catchall. Imported and
 * merged in `data/equipmentInfo.ts`. Grounded in NSCA Essentials of Strength
 * Training, StrongFirst kettlebell standards, and general calisthenics
 * coaching consensus.
 */

export const BODYWEIGHT_INFO: Partial<Record<Equipment, EquipmentInfo>> = {
  cables: {
    oneLiner: 'Pulley stations with adjustable height and handles.',
    description:
      'Cable towers (functional trainers) provide constant resistance through the entire range of motion. Most modern setups are dual-stack with arms that adjust to any height — low, mid, high. The constant tension and three-dimensional freedom make cables uniquely versatile.',
    specs: [
      { label: 'Setup', value: 'Single · dual · functional trainer' },
      { label: 'Pulley height', value: 'Floor → overhead, adjustable' },
      { label: 'Attachments', value: 'Rope · D-handle · bar · ankle strap' },
      { label: 'Resistance', value: 'Constant through ROM' },
    ],
    setupCues: [
      'Constant tension is the cable advantage. Don\'t pause at the bottom and let slack form.',
      'Stand a step back from the pulley so the cable has free travel without hitting the stack.',
      'Set the pulley height to match the resistance vector you want — high pulley for pulldowns, low for curls, mid for rows.',
    ],
    safetyNotes: [
      'Check the carabiner before every set. Loose attachments are how people get clocked.',
      'Don\'t let the stack slam at the bottom of the eccentric — that\'s where injury lives.',
    ],
    pros: [
      'Constant tension across the whole range — unique among free resistance.',
      'Infinite angle variation: high, mid, low; lateral, anterior, posterior.',
      'Joint-friendly: easy on shoulders and elbows compared to free weights.',
    ],
    cons: [
      'Stack max can limit absolute load for stronger lifters.',
      'Cables and pulleys wear — sometimes the resistance isn\'t exactly the stack number.',
    ],
    related: ['lat-pulldown', 'seated-row-machine', 'pec-deck'],
  },

  bodyweight: {
    oneLiner: 'No equipment. Just gravity and your own mass.',
    description:
      'Calisthenics, mobility, and athletic movement. Push-ups, pull-ups, lunges, squats, planks, burpees, dips — every fundamental movement pattern can be trained without a single weight. Progressive overload comes from leverage, tempo, ROM, and unilateral variations.',
    specs: [
      { label: 'Cost', value: 'Zero' },
      { label: 'Patterns', value: 'Push · pull · squat · hinge · brace · locomote' },
      { label: 'Progression', value: 'Leverage · tempo · ROM · unilateral' },
      { label: 'Space', value: '6×6 ft typical' },
    ],
    setupCues: [
      'Pick one progression per pattern (push-up → archer → one-arm). Master the previous step before advancing.',
      'Tempo work (5-sec descent, 5-sec hold) builds strength on movements that feel too easy.',
      'Pair bodyweight with a single anchor point (pull-up bar, gymnastic rings) for full programming.',
    ],
    safetyNotes: [
      'Wrist warm-up is non-negotiable before push-up volume. Wrists are the most common breakdown point.',
      'Don\'t jump skill progressions. Tendons adapt slower than muscle — they need months, not weeks.',
    ],
    pros: [
      'Free, anywhere, anytime.',
      'Builds true relative strength — strength per kg of bodyweight.',
      'Best joint health of any modality when programmed well.',
    ],
    cons: [
      'Heavy hinge and squat patterns are hard to progress without external load.',
      'Skill movements have steep learning curves.',
    ],
    related: ['pull-up-bar', 'dip-bar', 'suspension-trainer'],
  },

  'pull-up-bar': {
    oneLiner: 'Horizontal bar overhead, gripped for vertical pulls.',
    description:
      'The defining bodyweight pull tool. A standard pull-up bar is 24-30 mm thick steel, hung 7-8 ft off the floor so the lifter\'s feet clear with arms extended. Doorway, ceiling-mounted, free-standing, and outdoor park bars all qualify.',
    specs: [
      { label: 'Diameter', value: '24 - 30 mm' },
      { label: 'Height', value: '7 - 8 ft / 215 - 245 cm' },
      { label: 'Grips', value: 'Pronated · supinated · neutral' },
      { label: 'Patterns', value: 'Pull-up · chin-up · L-sit · muscle-up' },
    ],
    setupCues: [
      'Set the grip you want before jumping up. Adjusting mid-set wastes energy and loses tension.',
      'Hang dead, then engage shoulders down + back before pulling. "Pack the shoulder."',
      'Chin clears the bar at the top. Half-reps don\'t count. Slow eccentric on the descent.',
      'Bands or assisted pull-up machines bridge the gap from zero to one strict rep.',
    ],
    safetyNotes: [
      'Check the bar mount before EVERY first set. Loose doorway bars have hospitalized people.',
      'Don\'t drop off the bar from full hang — slow eccentric and step down. Shoulder elasticity protects you.',
    ],
    pros: [
      'Single best upper-body bodyweight strength test.',
      'Trains lats, biceps, grip, and core simultaneously.',
      'Scales from band-assisted to weighted to one-arm.',
    ],
    cons: [
      'Most beginners need months of training to hit one strict rep.',
      'High shear on shoulders if mobility is poor — warm up.',
    ],
    related: ['lat-pulldown', 'bodyweight', 'dip-bar'],
  },

  'dip-bar': {
    oneLiner: 'Parallel bars at chest height for triceps and chest dips.',
    description:
      'A pair of parallel bars, typically 50-60 cm apart at shoulder height or above, designed for the dip pattern. Available as standalone stations, parallette bars, gymnastic rings, or a power-rack attachment. Forearm-vertical at the bottom is the form benchmark.',
    specs: [
      { label: 'Spacing', value: '50 - 60 cm / 20 - 24 in' },
      { label: 'Diameter', value: '32 - 38 mm typical' },
      { label: 'Height', value: 'Feet clear at full extension' },
      { label: 'Patterns', value: 'Dip · L-sit · leg raise' },
    ],
    setupCues: [
      'Lean forward (~30°) for chest emphasis. Stay vertical for triceps emphasis.',
      'Lower until upper arm is parallel to the floor — past that, only if your shoulders cooperate.',
      'Squeeze the bars hard — grip tension cleans up technique throughout the body.',
      'Use a dip belt to load past bodyweight once 10+ strict reps are easy.',
    ],
    safetyNotes: [
      'Don\'t bounce out of the bottom. The anterior shoulder pays for it.',
      'Avoid bench dips with feet on a second bench — the position is brutal on the shoulder capsule.',
    ],
    pros: [
      'Powerful chest, triceps, and shoulder builder.',
      'Easy to load with a weight belt — scales from one rep to triple-bodyweight territory.',
      'Trains the upper body in a vertical plane that pressing can\'t reach.',
    ],
    cons: [
      'Hard on the anterior shoulder if mobility is poor.',
      'Underused due to fear — most lifters never build the base.',
    ],
    related: ['pull-up-bar', 'bodyweight', 'bench'],
  },

  bench: {
    oneLiner: 'Flat, incline, or decline platform for pressing and accessory work.',
    description:
      'The most-used accessory in a strength gym. Flat for bench press and rows. Incline (15-45°) shifts pressing emphasis toward the upper chest and front delts. Decline reduces shoulder involvement and biases the lower chest. Adjustable benches do all three.',
    specs: [
      { label: 'Heights', value: '~17 in / 43 cm flat' },
      { label: 'Widths', value: '~11 - 12 in / 28 - 30 cm pad' },
      { label: 'Angles', value: 'Flat · 30/45/60° incline · decline' },
      { label: 'Capacity', value: '500 - 1000 lb typical' },
    ],
    setupCues: [
      'Pad width matters — too wide blocks shoulder retraction, too narrow feels unstable. ~11 in is the sweet spot for most.',
      'For bench press: feet planted, glutes on pad, slight arch, scaps retracted hard.',
      'Adjustable benches: lock the pin every set. A collapsing back during a press is a serious injury risk.',
    ],
    safetyNotes: [
      'Bench press without a spotter: roll-of-shame technique (bar to belly, sit up) saves you if rack pins aren\'t set. Set the pins.',
      'Test the bench\'s stability before loading heavy. Wobble = walk away.',
    ],
    pros: [
      'Foundational accessory — every upper-body workout uses one.',
      'Adjustable benches are space-efficient and cover all angles.',
      'Cheap to add to a home gym.',
    ],
    cons: [
      'Cheap benches wobble under heavy load — invest in a sturdy one.',
      'Pad firmness matters. Too soft eats setup tightness on heavy bench.',
    ],
    related: ['barbell', 'dumbbells', 'chest-press-machine'],
  },

  bands: {
    oneLiner: 'Elastic loops or tubes that resist stretch.',
    description:
      'Latex (or fabric-wrapped) resistance bands that increase tension as they stretch. Color-coded by tension (varies by brand — typically red < blue < black < purple). Used for warm-ups, accommodating resistance on barbell lifts, assisted pull-ups, and travel workouts.',
    specs: [
      { label: 'Types', value: 'Loop · tube · pull-up assist' },
      { label: 'Tension range', value: '5 - 200+ lb at full stretch' },
      { label: 'Color codes', value: 'Brand-specific (red weak → purple strong)' },
      { label: 'Material', value: 'Latex (allergen risk) or fabric' },
    ],
    setupCues: [
      'Tension scales with stretch — band "weight" is at full stretch, less at the start.',
      'Pair bands with barbell lifts for accommodating resistance (heavier at lockout, lighter at the bottom).',
      'Inspect for nicks before each session. Bands snap suddenly, not slowly.',
      'For pull-up assistance, loop one end around a bar, put the other under your knee or foot.',
    ],
    safetyNotes: [
      'A snapping band can take an eye out. Always face away from anchor points.',
      'Replace bands at the first sign of cracking. Latex degrades with UV and time.',
    ],
    pros: [
      'Cheap, light, portable.',
      'Excellent for warm-up activation (shoulder dislocates, glute bridges with band).',
      'Accommodating resistance is a proven powerlifting tool.',
    ],
    cons: [
      'Tension is non-linear — hard to track "load" precisely.',
      'Bands snap with use. Plan to replace every 6-12 months.',
    ],
    related: ['bodyweight', 'suspension-trainer', 'dumbbells'],
  },

  'suspension-trainer': {
    oneLiner: 'Adjustable straps with handles, anchored overhead.',
    description:
      'TRX, gymnastic rings, and similar systems. The straps anchor to a high point; the user holds handles or stands on foot cradles. Instability turns every movement into a stabilizer challenge. Gymnastic rings (wood/plastic, traditional) and TRX-style trainers are the two main types.',
    specs: [
      { label: 'Anchor', value: 'Ceiling · door · pull-up bar' },
      { label: 'Adjustability', value: 'Length set in seconds' },
      { label: 'Body angle', value: 'Sets resistance' },
      { label: 'Types', value: 'TRX · gymnastic rings · gymnastic straps' },
    ],
    setupCues: [
      'Body angle is the load. More horizontal = harder. Smaller angle changes make big differences.',
      'Pull shoulders down and back before initiating any pull or push.',
      'Keep tension on the straps the whole set — slack = momentum cheat.',
      'For rings, "turn the rings out" at the top of pushes and pulls for stability.',
    ],
    safetyNotes: [
      'Check the anchor point can hold 3-5× your bodyweight. Doorway anchors fail under sloppy dips.',
      'Don\'t go to failure with feet off the ground — recovery position matters.',
    ],
    pros: [
      'Joint-friendly: free rotation reduces shoulder pinching on dips, pull-ups, push-ups.',
      'Massive stabilizer demand builds carry-over strength.',
      'Portable: full upper-body session from a doorway, tree, or beam.',
    ],
    cons: [
      'Heavy loading is hard. Above bodyweight resistance is tricky to add.',
      'Rings have a steep skill curve. The first muscle-up takes most people 2+ years.',
    ],
    related: ['bodyweight', 'pull-up-bar', 'bands'],
  },

  'medicine-ball': {
    oneLiner: 'Weighted ball for throws, slams, twists, and core work.',
    description:
      'Rubber or leather sphere, typically 4-30 lb. Distinct from a slam ball — most medicine balls bounce or have a slight rebound, making them suited for partner work and wall throws. Used in rotational athleticism, plyometric upper-body work, and core training.',
    specs: [
      { label: 'Weight range', value: '4 - 30 lb · 2 - 14 kg' },
      { label: 'Diameter', value: '~25 - 35 cm' },
      { label: 'Material', value: 'Rubber · leather · vinyl' },
      { label: 'Bounce', value: 'Slight (vs slam ball)' },
    ],
    setupCues: [
      'Pick a ball heavy enough to challenge force production but light enough to throw fast.',
      'For wall throws (rotational): square hips first, then explosively rotate. Catch and reset under control.',
      'Slam variants exist — use a true slam ball there. Med balls bounce and can fly back at the face.',
    ],
    safetyNotes: [
      'Wall throws: confirm the wall can take the impact. Drywall or thin partitions are out.',
      'For partner throws, communicate every rep. Caught off-guard = jammed wrist.',
    ],
    pros: [
      'Develops rotational power — the most under-trained athletic quality.',
      'Cheap and durable. One ball covers warm-ups through power work.',
      'Builds athleticism through actual ballistic intent.',
    ],
    cons: [
      'Not for slams (use a dead-weight slam ball).',
      'Limited loading range — top end is light vs barbell work.',
    ],
    related: ['slam-ball', 'kettlebells', 'plyo-box'],
  },

  'slam-ball': {
    oneLiner: 'Dead-weight ball designed for slams. Zero bounce.',
    description:
      'Sand- or gel-filled rubber ball, 5-50 lb. Unlike a medicine ball, a slam ball is designed for full-force slams into concrete or rubber. No bounce, no rebound — the energy is absorbed. Used for power conditioning, full-body finishers, and explosive training.',
    specs: [
      { label: 'Weight range', value: '5 - 50 lb · 2 - 23 kg' },
      { label: 'Diameter', value: '23 - 35 cm' },
      { label: 'Fill', value: 'Sand · gel · iron shot' },
      { label: 'Bounce', value: 'None (designed dead)' },
    ],
    setupCues: [
      'Pick the ball up to chest height, then overhead and behind.',
      'Slam hard — drive hips down, hinge with the slam. The intent is maximum velocity.',
      'Reset every rep. No "rebound" slams — the ball won\'t bounce.',
      'Slam onto rubber matting or concrete. Tile floor = cracked tile.',
    ],
    safetyNotes: [
      'Stand outside the slam path. The ball doesn\'t bounce, but watch your toes.',
      'Older slam balls split — inspect for splits before each session.',
    ],
    pros: [
      'Lets you train explosive power without complex Olympic lift technique.',
      'Excellent conditioning finisher.',
      'Spinal-loading is brief and minimal.',
    ],
    cons: [
      'Noisy — neighbors and downstairs apartments will not be fans.',
      'One-trick pony. You\'re slamming or you\'re not using it.',
    ],
    related: ['medicine-ball', 'kettlebells', 'plyo-box'],
  },

  'foam-roller': {
    oneLiner: 'Cylinder for self-myofascial release and mobility work.',
    description:
      'Closed-cell foam (or EVA) cylinder, typically 36 in / 90 cm long and 6 in / 15 cm in diameter. Used to roll out major muscle groups, increase blood flow, and prep tissue before training. Textured versions ("rumble" or trigger-point rollers) dig deeper.',
    specs: [
      { label: 'Length', value: '60 - 90 cm / 24 - 36 in' },
      { label: 'Diameter', value: '~15 cm / 6 in' },
      { label: 'Density', value: 'Soft · medium · high (firmer = deeper)' },
      { label: 'Surface', value: 'Smooth · textured (trigger point)' },
    ],
    setupCues: [
      'Slow rolling, 30-60 seconds per muscle group. Faster doesn\'t work better.',
      'Pause and breathe on tender spots for 20-30 seconds — that\'s where the release happens.',
      'Use before workouts to wake tissue up; after to flush fatigue.',
      'Avoid rolling directly on the spine, kneecaps, or ribs.',
    ],
    safetyNotes: [
      'Sharp pain ≠ effective rolling. Discomfort, yes; sharp pain, back off.',
      'Don\'t roll a healing strain or fresh injury — let it close first.',
    ],
    pros: [
      'Real-time ROM improvement for pre-workout prep.',
      'Cheap, takes 2 minutes per body part.',
      'No skill required — just lie down and roll.',
    ],
    cons: [
      'Effects are temporary (~30 min for ROM gains).',
      'Doesn\'t replace strength work or stretching for long-term flexibility.',
    ],
    related: ['exercise-ball', 'bodyweight', 'bands'],
  },

  'exercise-ball': {
    oneLiner: 'Large inflated stability ball (Swiss / Pilates / yoga ball).',
    description:
      'A burst-resistant PVC ball, 45-85 cm in diameter, sized to user height (45 cm for under 5\'0", 65 cm for 5\'7"-6\'0", 75 cm for 6\'+). Used for core work, hamstring curls, stability progressions, and as an unstable surface for novel training stimuli.',
    specs: [
      { label: 'Size 45', value: 'Under 5\'0" / 152 cm' },
      { label: 'Size 55', value: '5\'0" - 5\'5" / 152 - 165 cm' },
      { label: 'Size 65', value: '5\'5" - 6\'0" / 165 - 183 cm' },
      { label: 'Size 75', value: '6\'0"+ / 183 cm+' },
    ],
    setupCues: [
      'Inflate to firm (not rock-hard). A slight squish on sit gives traction without rolling.',
      'For ball curls: feet on ball, hips up, pull heels toward butt. Don\'t let hips drop.',
      'For pikes: hands on floor, feet on ball, drive hips up.',
      'Use a non-slip mat — ball + tile floor is a slipping hazard.',
    ],
    safetyNotes: [
      'Check inflation before each use. Slow leaks are subtle but matter.',
      'Anti-burst rating is real. Cheap balls don\'t have it — they pop, hard.',
    ],
    pros: [
      'Cheap, light, surprisingly versatile.',
      'Adds instability without high injury risk.',
      'Great for core endurance work.',
    ],
    cons: [
      'Takes up space — there\'s no folding it.',
      'Unstable-surface training is over-hyped. Use sparingly.',
    ],
    related: ['foam-roller', 'bands', 'bodyweight'],
  },

  'plyo-box': {
    oneLiner: 'Stable elevated platform for box jumps, step-ups, depth jumps.',
    description:
      'Wood, steel, or foam platforms, 12-36 inches tall (often three-in-one wood boxes flip to give multiple heights). Used for vertical and depth jumps, step-ups, and elevated push-ups. Foam boxes are forgiving on missed jumps; wood/steel are stiffer and feel more athletic.',
    specs: [
      { label: 'Height range', value: '12 - 36 in / 30 - 90 cm' },
      { label: 'Materials', value: 'Wood (3-in-1) · steel · foam (safest)' },
      { label: 'Surface', value: 'Anti-slip texture or rubber' },
      { label: 'Use', value: 'Box jumps · step-ups · depth jumps' },
    ],
    setupCues: [
      'Box jumps train concentric power — focus on hip extension, not raw height. Step down each rep.',
      'Set a height where you can land in a quarter-squat, not collapsed into a deep squat.',
      'Step-ups: drive through the heel of the working leg. Don\'t push off with the trailing foot.',
      'Depth jumps are advanced. Only after a base of strength and jump training.',
    ],
    safetyNotes: [
      'Foam boxes for skill development. Wood / steel only after consistent landings.',
      'Never jump down off a box. The eccentric load is brutal on knees and Achilles.',
      'Wood box edges shred shins on missed jumps. Tape your shins or accept the scars.',
    ],
    pros: [
      'Trains explosive power and reactive strength.',
      'Carryover to vertical jump, sprint acceleration, and athletic performance.',
      'Step-ups are an excellent unilateral leg builder.',
    ],
    cons: [
      'Steep skill barrier. Form breaks at fatigue — keep sets short.',
      'Misjudged jumps = bloody shins. Foam alternatives exist for a reason.',
    ],
    related: ['slam-ball', 'medicine-ball', 'bodyweight'],
  },

  other: {
    oneLiner: 'Equipment that doesn\'t fit a standard category.',
    description:
      'Specialty implements: sleds, atlas stones, sandbags, yokes, axles, fat-grip handles, weighted vests, and one-off niche tools. Each has its own rules. If you\'re looking at this slug, the exercise probably uses something specific.',
    specs: [
      { label: 'Category', value: 'Specialty / niche' },
      { label: 'Examples', value: 'Sled · sandbag · yoke · axle · vest' },
      { label: 'Common use', value: 'Conditioning · strongman · variety' },
      { label: 'Setup', value: 'Equipment-specific' },
    ],
    setupCues: [
      'Read the implement before loading. Strongman tools have unique handle widths, balance points, and grips.',
      'Start light. The "weird" stress of unusual implements catches everyone out the first session.',
      'Track separately from your main lifts — these are accessories or conditioning, not 1RM contests.',
    ],
    safetyNotes: [
      'Sandbags shift mid-rep. Don\'t cling on for a missed rep — release and reset.',
      'Sled pushes and drags are hard on calves. Build slowly.',
    ],
    pros: [
      'Breaks the staleness of the standard barbell template.',
      'Carryover to real-world strength and conditioning.',
      'Adds variety without disrupting a main strength program.',
    ],
    cons: [
      'Specialty by definition — most gyms don\'t have these.',
      'No standardized progression.',
    ],
    related: ['plates', 'kettlebells', 'bodyweight'],
  },
};
