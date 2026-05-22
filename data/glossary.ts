/**
 * Anvil glossary — the in-app lifting dictionary.
 *
 * Source of truth for both the onboarding glossary step and the standalone
 * /glossary screen. Add new terms here; both surfaces pick them up.
 *
 * Keep definitions tight (1-3 sentences). When in doubt err toward how a
 * lifter would explain it to a friend, not a textbook citation. Cite a
 * methodology only when the term is methodology-specific (RP for MEV/MAV/MRV,
 * Wendler for 5/3/1, etc.).
 */

export type GlossaryCategory =
  | 'basics'
  | 'strength'
  | 'hypertrophy'
  | 'programming'
  | 'cardio'
  | 'mobility'
  | 'anvil';

export const GLOSSARY_CATEGORY_LABELS: Record<GlossaryCategory, string> = {
  basics: 'Basics',
  strength: 'Strength',
  hypertrophy: 'Hypertrophy',
  programming: 'Programming',
  cardio: 'Cardio',
  mobility: 'Mobility · Recovery',
  anvil: 'Anvil',
};

export type GlossaryTerm = {
  /** Display name. Acronyms render uppercase, regular terms in title case. */
  term: string;
  /** Short list of alt spellings, expansions, or related words. Powers search. */
  aliases?: string[];
  category: GlossaryCategory;
  /** The definition. 1-3 sentences. Plain text — no markdown. */
  definition: string;
};

export const GLOSSARY: ReadonlyArray<GlossaryTerm> = [
  // ─── Basics ──────────────────────────────────────────────────────────
  {
    term: 'Rep',
    aliases: ['repetition'],
    category: 'basics',
    definition:
      'One repetition — one full execution of the lift, from start position back to start position.',
  },
  {
    term: 'Set',
    category: 'basics',
    definition:
      'A group of consecutive reps performed without putting the weight down. "3 × 8" means 3 sets of 8 reps.',
  },
  {
    term: 'Working set',
    category: 'basics',
    definition:
      'A real set at your target weight — not a warm-up. Working sets are what drive adaptation; warmups just prepare you.',
  },
  {
    term: 'Warmup set',
    category: 'basics',
    definition:
      'Sub-maximal sets at lower weight to grease the movement and prime the CNS before working sets. Don\'t count toward volume.',
  },
  {
    term: 'BW',
    aliases: ['bodyweight'],
    category: 'basics',
    definition:
      'Bodyweight. Used as the load for unloaded movements like push-ups, pull-ups, and dips. Anvil shows "BW" instead of 0.',
  },
  {
    term: 'ROM',
    aliases: ['range of motion'],
    category: 'basics',
    definition:
      'Range of motion — how far you move the weight through a rep. Full ROM (lockout to lockout) generally beats partial ROM for hypertrophy.',
  },
  {
    term: 'Tempo',
    aliases: ['cadence'],
    category: 'basics',
    definition:
      'How fast you move through a rep, typically written as 4 numbers: eccentric / pause / concentric / pause (e.g. 3-1-2-0 = 3s down, 1s pause, 2s up, no pause).',
  },
  {
    term: 'Compound',
    aliases: ['multi-joint'],
    category: 'basics',
    definition:
      'A lift that moves multiple joints (squat, deadlift, bench, row, press). Compounds deliver the most strength + hypertrophy ROI.',
  },
  {
    term: 'Isolation',
    aliases: ['single-joint'],
    category: 'basics',
    definition:
      'A lift that moves one joint (curl, leg extension, lateral raise). Isolations let you target weak points or muscles compounds under-stimulate.',
  },
  {
    term: 'DOMS',
    aliases: ['delayed onset muscle soreness', 'sore'],
    category: 'basics',
    definition:
      'Delayed Onset Muscle Soreness — the day-after-tomorrow soreness from training a muscle hard, especially something novel. Not a measure of how good the session was.',
  },

  // ─── Strength ────────────────────────────────────────────────────────
  {
    term: '1RM',
    aliases: ['one rep max', 'max'],
    category: 'strength',
    definition:
      'One-rep max — the most weight you can lift for a single clean rep. Most program intensities are written as a % of 1RM.',
  },
  {
    term: 'PR',
    aliases: ['pr', 'personal record', 'personal best', 'pb'],
    category: 'strength',
    definition:
      'Personal Record — a new best at a given rep count or 1RM. Anvil flashes "NEW PR" and stores the achievement in your history when you set one.',
  },
  {
    term: 'RPE',
    aliases: ['rate of perceived exertion'],
    category: 'strength',
    definition:
      'Rate of Perceived Exertion — a 1-10 effort scale. RPE 8 ≈ "could have done 2 more reps". RPE 10 = absolute failure. Anvil logs RPE per set.',
  },
  {
    term: 'RIR',
    aliases: ['reps in reserve'],
    category: 'strength',
    definition:
      'Reps In Reserve — how many more clean reps you could have done at that weight. The inverse of RPE: RIR 2 ≈ RPE 8.',
  },
  {
    term: 'SBD',
    aliases: ['big three', 'squat bench deadlift'],
    category: 'strength',
    definition:
      'Squat, Bench, Deadlift — the powerlifting "big three". Most strength programs orbit these lifts.',
  },
  {
    term: 'Lockout',
    category: 'strength',
    definition:
      'The top end of a lift where joints fully straighten. Bench lockout = arms straight; deadlift lockout = upright, shoulders back.',
  },
  {
    term: 'Strength standards',
    category: 'strength',
    definition:
      'Reference numbers for novice / intermediate / advanced / elite lifters at a given bodyweight. Useful for sanity-checking where you are.',
  },

  // ─── Hypertrophy ─────────────────────────────────────────────────────
  {
    term: 'MEV',
    aliases: ['minimum effective volume'],
    category: 'hypertrophy',
    definition:
      'Minimum Effective Volume — the fewest weekly working sets per muscle that still produce growth. From Renaissance Periodization.',
  },
  {
    term: 'MAV',
    aliases: ['maximum adaptive volume'],
    category: 'hypertrophy',
    definition:
      'Maximum Adaptive Volume — the weekly set count that produces the most growth before recovery breaks down. Sit here most of the time.',
  },
  {
    term: 'MRV',
    aliases: ['maximum recoverable volume'],
    category: 'hypertrophy',
    definition:
      'Maximum Recoverable Volume — the most weekly sets you can do without losing strength session-over-session. Push past = deload time.',
  },
  {
    term: 'Mechanical tension',
    category: 'hypertrophy',
    definition:
      'High force against a muscle through a full ROM near failure. Considered the primary driver of hypertrophy in current literature.',
  },
  {
    term: 'Drop set',
    category: 'hypertrophy',
    definition:
      'Run a set to near-failure, immediately strip weight (~20%), continue without rest. Great for finishing isolation work; rough on recovery if overused.',
  },
  {
    term: 'Rest-pause',
    aliases: ['myo-reps'],
    category: 'hypertrophy',
    definition:
      'Take a set to near-failure, rest 15-20s, do as many more reps as possible, repeat 1-2x. Pack more reps near failure in less time.',
  },
  {
    term: 'TUT',
    aliases: ['time under tension'],
    category: 'hypertrophy',
    definition:
      'Time Under Tension — total seconds a muscle is loaded during a set. Slower tempos crank TUT for the same rep count.',
  },

  // ─── Programming ─────────────────────────────────────────────────────
  {
    term: 'Periodization',
    category: 'programming',
    definition:
      'Planned variation of volume, intensity, and exercise selection over weeks/months. Goal: keep adapting without crashing.',
  },
  {
    term: 'Linear progression',
    aliases: ['LP'],
    category: 'programming',
    definition:
      'Add weight every session. Works as a novice; stalls within ~6 months for most lifters. Programs: Starting Strength, StrongLifts 5×5.',
  },
  {
    term: 'DUP',
    aliases: ['daily undulating periodization'],
    category: 'programming',
    definition:
      'Daily Undulating Periodization — rotate rep ranges across sessions in the same week (e.g. Mon 5s, Wed 8s, Fri 3s). Lower fatigue than block periodization.',
  },
  {
    term: 'Block periodization',
    category: 'programming',
    definition:
      'Stack same-stimulus sessions in 3-6 week blocks (hypertrophy block, strength block, peaking block). Lets you push one quality hard before swapping.',
  },
  {
    term: 'Microcycle · Mesocycle · Macrocycle',
    category: 'programming',
    definition:
      'A week, a phase (3-6 weeks), and a season (months). Programs zoom out from micro → meso → macro to keep peaks aligned with goals.',
  },
  {
    term: 'Deload',
    category: 'programming',
    definition:
      'A planned light week — usually ~20% load drop or volume cut. Restores fatigue without losing strength. Insert when MRV is exceeded or every 4-6 weeks.',
  },
  {
    term: 'Specificity · Overload · Variation',
    aliases: ['SAID', 'overload principle'],
    category: 'programming',
    definition:
      'The three programming axes. Specificity: train the thing you want to get better at. Overload: progressively harder. Variation: enough novelty to keep adapting.',
  },
  {
    term: '5/3/1',
    aliases: ['wendler', '531'],
    category: 'programming',
    definition:
      'Jim Wendler\'s strength program — submaximal main lifts at 65/75/85% (week 1), 70/80/90% (week 2), 75/85/95% AMRAP (week 3), then deload. Slow, sustainable, beats most things long-term.',
  },
  {
    term: 'GZCLP',
    category: 'programming',
    definition:
      'A novice-friendly version of GZCL with linear progression. T1 / T2 / T3 tiers separate strength (heavy compound), hypertrophy compound, and accessory work.',
  },
  {
    term: 'Active program',
    category: 'anvil',
    definition:
      'The program Anvil is tracking you against right now. Visible on the Train tab. You can switch active programs anytime under Programs.',
  },

  // ─── Cardio · Conditioning ───────────────────────────────────────────
  {
    term: 'HIIT',
    aliases: ['high intensity interval training'],
    category: 'cardio',
    definition:
      'High-Intensity Interval Training — short maximal efforts (15-60s) alternating with low-intensity rest. High VO2 + EPOC bang-for-buck, but rough on recovery.',
  },
  {
    term: 'Zone 2',
    aliases: ['z2', 'aerobic base'],
    category: 'cardio',
    definition:
      'Steady-state cardio at ~60-70% max HR — fast enough to elevate breathing, slow enough to hold a conversation. Builds the aerobic base without crushing recovery.',
  },
  {
    term: 'LISS',
    aliases: ['low intensity steady state'],
    category: 'cardio',
    definition:
      'Low-Intensity Steady State — walking, easy bike, easy row. Aerobic, very low fatigue cost. The most underrated conditioning tool for lifters.',
  },
  {
    term: 'AMRAP',
    aliases: ['as many rounds as possible', 'as many reps as possible'],
    category: 'cardio',
    definition:
      'As Many Rounds (or Reps) As Possible. Set a time cap, do as many quality rounds/reps as you can. Common CrossFit + Anvil interval timer mode.',
  },
  {
    term: 'EMOM',
    aliases: ['every minute on the minute'],
    category: 'cardio',
    definition:
      'Every Minute On the Minute — at the top of each minute, do a set; rest the remainder. Built-in pacing structure with rising/falling intensity.',
  },
  {
    term: 'Tabata',
    category: 'cardio',
    definition:
      '20 seconds work / 10 seconds rest × 8 rounds (4 minutes). Maximal effort throughout. From Dr. Izumi Tabata\'s 1996 study on speed skaters.',
  },
  {
    term: 'VO2 max',
    category: 'cardio',
    definition:
      'The peak rate at which your body uses oxygen during exercise. Strong correlate of cardiovascular fitness and longevity. Improvable via HIIT + Z2 mix.',
  },

  // ─── Mobility · Recovery ─────────────────────────────────────────────
  {
    term: 'Mobility vs Flexibility',
    category: 'mobility',
    definition:
      'Flexibility = passive ROM (touch your toes). Mobility = ACTIVE ROM under control (ATG squat, full overhead reach). Mobility is what transfers to lifting.',
  },
  {
    term: 'PNF stretching',
    aliases: ['proprioceptive neuromuscular facilitation', 'contract-relax'],
    category: 'mobility',
    definition:
      'Contract-relax stretching — push against resistance for 5-10s, relax, deepen the stretch. Among the most effective ways to lengthen tight tissue fast.',
  },
  {
    term: 'SMR',
    aliases: ['self-myofascial release', 'foam rolling'],
    category: 'mobility',
    definition:
      'Self-Myofascial Release — foam-rolling, lacrosse ball, peanut. Reduces perceived muscle stiffness short-term; less clear long-term performance benefit.',
  },
  {
    term: 'Active recovery',
    category: 'mobility',
    definition:
      'Light movement on rest days — walking, easy bike, mobility flows. Speeds tissue circulation and DOMS clearance without adding training stress.',
  },
  {
    term: 'CNS fatigue',
    aliases: ['central nervous system'],
    category: 'mobility',
    definition:
      'Central nervous system fatigue — global tiredness from very heavy / very fast efforts (1RMs, max sprints). Recovers slower than muscle fatigue. Manage with deloads.',
  },

  // ─── Anvil specifics ─────────────────────────────────────────────────
  {
    term: 'Custom exercise',
    category: 'anvil',
    definition:
      'A lift you add yourself when the library is missing something. Lives on your device only (id prefix `custom-`). Show up in builder, search, and analytics.',
  },
  {
    term: 'Anvil mode',
    aliases: ['anvil sounds', 'sound feedback'],
    category: 'anvil',
    definition:
      'The third feedback mode (alongside silent and haptic) where Anvil plays short percussive sounds on presses, set logs, and PRs. Toggle in You → Feedback.',
  },
  {
    term: 'Brutalist Performance',
    aliases: ['design language'],
    category: 'anvil',
    definition:
      'Anvil\'s visual language — cream paper, ink black, deep brick accent, thick borders, zero rounding, hand-drawn brutalist icons. Performance over decoration.',
  },
  {
    term: 'Coach',
    category: 'anvil',
    definition:
      'Anvil\'s AI chat tab, backed by your Gemini key. Knows your profile, recent sessions, active program, PRs, and the app itself. Ask form questions, programming tweaks, or "what\'s next".',
  },
  {
    term: 'Plateau check',
    category: 'anvil',
    definition:
      'A Coach action that diagnoses a stalled lift and suggests a deload / variation / volume tweak. Open from Coach → Plateau.',
  },
];

/**
 * Search the glossary. Matches against term + aliases (case-insensitive,
 * substring). Empty query returns everything.
 */
export function searchGlossary(query: string): GlossaryTerm[] {
  const q = query.trim().toLowerCase();
  if (!q) return GLOSSARY.slice();
  return GLOSSARY.filter((t) => {
    if (t.term.toLowerCase().includes(q)) return true;
    if (t.definition.toLowerCase().includes(q)) return true;
    if (t.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
    return false;
  });
}
