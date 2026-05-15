import React from 'react';
import { Rect, Line, Path, Circle, Polygon } from 'react-native-svg';

/**
 * Machine + cable illustrations. Detailed side-elevation drawings of each
 * piece of plate-loaded or pin-loaded equipment, showing the frame, the
 * functional moving parts (arms, pulleys, cables, sleds), the seat / pads,
 * and the weight stack or load attachment.
 *
 * Style: blueprint / instruction-manual feel — clean lines, no gradients,
 * curves only where the equipment shape demands them.
 */

type Props = { c: string; f: string };

// ─── Smith machine ────────────────────────────────────────────────────

export function SmithMachineFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two vertical rails */}
      <Line x1="80" y1="14" x2="80" y2="200" strokeWidth={4} />
      <Line x1="240" y1="14" x2="240" y2="200" strokeWidth={4} />
      {/* Top crossbar */}
      <Line x1="60" y1="14" x2="260" y2="14" strokeWidth={5} />
      {/* Base feet */}
      <Line x1="50" y1="200" x2="110" y2="200" strokeWidth={5} />
      <Line x1="210" y1="200" x2="270" y2="200" strokeWidth={5} />

      {/* Safety hook notches on rails */}
      {Array.from({ length: 6 }).map((_, i) => {
        const y = 50 + i * 26;
        return (
          <React.Fragment key={i}>
            <Line x1="74" y1={y} x2="86" y2={y} strokeWidth={1.5} stroke={c} />
            <Line x1="234" y1={y} x2="246" y2={y} strokeWidth={1.5} stroke={c} />
          </React.Fragment>
        );
      })}

      {/* Barbell across rails */}
      <Line x1="60" y1="120" x2="260" y2="120" strokeWidth={5} />
      {/* Carriage hooks at bar ends */}
      <Rect x="72" y="112" width="16" height="16" fill={f} />
      <Rect x="232" y="112" width="16" height="16" fill={f} />

      {/* Plates on left side of bar */}
      <Rect x="60" y="90" width="10" height="60" fill={f} />
      <Rect x="48" y="78" width="10" height="84" fill={f} />
      <Rect x="36" y="68" width="10" height="104" fill={f} />
      {/* Plates on right side of bar */}
      <Rect x="250" y="90" width="10" height="60" fill={f} />
      <Rect x="262" y="78" width="10" height="84" fill={f} />
      <Rect x="274" y="68" width="10" height="104" fill={f} />

      {/* Rack hook handle indicator (small jut on each carriage) */}
      <Line x1="88" y1="120" x2="100" y2="115" strokeWidth={2} stroke={c} />
      <Line x1="220" y1="115" x2="232" y2="120" strokeWidth={2} stroke={c} />
    </>
  );
}

// ─── Hack squat ───────────────────────────────────────────────────────

export function HackSquatFig({ f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two parallel angled rails (45°) */}
      <Line x1="60" y1="200" x2="240" y2="40" strokeWidth={4} />
      <Line x1="80" y1="200" x2="260" y2="40" strokeWidth={4} />

      {/* Cross brace at top */}
      <Line x1="232" y1="48" x2="252" y2="48" strokeWidth={3} />

      {/* Sled / shoulder-pad carriage on the rail */}
      <Polygon points="130,140 200,76 232,98 162,162" fill={f} />
      {/* Shoulder pads (two cylinders on top of carriage) */}
      <Rect x="180" y="76" width="14" height="26" fill={f} />
      <Rect x="200" y="76" width="14" height="26" fill={f} />

      {/* Weight horns on sides of sled (with plates) */}
      <Line x1="130" y1="140" x2="100" y2="155" strokeWidth={4} />
      <Rect x="80" y="138" width="20" height="32" fill={f} />
      <Rect x="68" y="128" width="10" height="52" fill={f} />

      <Line x1="232" y1="98" x2="262" y2="84" strokeWidth={4} />
      <Rect x="262" y="68" width="20" height="32" fill={f} />
      <Rect x="284" y="58" width="10" height="52" fill={f} />

      {/* Footplate at base of rails */}
      <Rect x="36" y="184" width="50" height="16" fill={f} />
      {/* Bottom support */}
      <Line x1="20" y1="200" x2="106" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Leg press ────────────────────────────────────────────────────────

export function LegPressFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two parallel angled rails (45°) going up-right */}
      <Line x1="40" y1="200" x2="260" y2="20" strokeWidth={4} />
      <Line x1="64" y1="200" x2="284" y2="20" strokeWidth={4} />

      {/* Sled carriage */}
      <Polygon points="160,124 220,76 240,92 180,140" fill={f} />

      {/* Footplate at top of rails */}
      <Polygon points="230,18 290,18 296,38 236,38" fill={f} />
      {/* Footplate vertical lines (foot positioning hint) */}
      <Line x1="248" y1="20" x2="248" y2="36" strokeWidth={1.5} stroke={c} />
      <Line x1="262" y1="20" x2="262" y2="36" strokeWidth={1.5} stroke={c} />
      <Line x1="276" y1="20" x2="276" y2="36" strokeWidth={1.5} stroke={c} />

      {/* Seat / backrest at lower end */}
      <Polygon points="14,158 70,158 80,178 24,178" fill={f} />
      <Polygon points="40,124 80,140 90,160 50,144" fill={f} />

      {/* Weight horns on sides of sled */}
      <Line x1="180" y1="140" x2="170" y2="160" strokeWidth={3} />
      <Rect x="158" y="158" width="14" height="22" fill={f} />
      <Rect x="146" y="150" width="10" height="38" fill={f} />

      {/* Base supports */}
      <Line x1="14" y1="200" x2="86" y2="200" strokeWidth={5} />
      <Line x1="30" y1="200" x2="30" y2="180" strokeWidth={3} />
    </>
  );
}

// ─── Leg extension ────────────────────────────────────────────────────

export function LegExtensionFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Frame uprights */}
      <Line x1="46" y1="40" x2="46" y2="200" strokeWidth={4} />
      <Line x1="160" y1="60" x2="160" y2="200" strokeWidth={4} />

      {/* Backrest pad */}
      <Rect x="50" y="60" width="22" height="76" fill={f} />
      {/* Seat */}
      <Rect x="50" y="138" width="110" height="20" fill={f} />
      {/* Seat support */}
      <Line x1="100" y1="158" x2="100" y2="200" strokeWidth={3} />

      {/* Pivot block at front of seat */}
      <Rect x="156" y="138" width="14" height="14" fill={f} />
      <Circle cx="163" cy="145" r="3" fill={c} />

      {/* Lever arm extending forward and up */}
      <Line x1="163" y1="145" x2="262" y2="80" strokeWidth={5} />

      {/* Shin pad at end of arm */}
      <Rect x="252" y="64" width="18" height="34" fill={f} />
      <Circle cx="261" cy="62" r="6" fill={f} />

      {/* Weight stack on side (representing pulley-loaded) */}
      <Rect x="20" y="44" width="20" height="100" fill={f} />
      {/* Stack divider lines */}
      <Line x1="20" y1="60" x2="40" y2="60" strokeWidth={1.5} stroke={c} />
      <Line x1="20" y1="76" x2="40" y2="76" strokeWidth={1.5} stroke={c} />
      <Line x1="20" y1="92" x2="40" y2="92" strokeWidth={1.5} stroke={c} />
      <Line x1="20" y1="108" x2="40" y2="108" strokeWidth={1.5} stroke={c} />
      <Line x1="20" y1="124" x2="40" y2="124" strokeWidth={1.5} stroke={c} />

      {/* Base */}
      <Line x1="14" y1="200" x2="180" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Leg curl ─────────────────────────────────────────────────────────

export function LegCurlFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Bench pad (horizontal) — prone curl */}
      <Rect x="60" y="86" width="160" height="18" fill={f} />
      {/* Pad bump for elevated hip section */}
      <Rect x="80" y="76" width="40" height="10" fill={f} />

      {/* Head support (raised at left end) */}
      <Rect x="40" y="74" width="22" height="14" fill={f} />

      {/* Bench legs (A-frame) */}
      <Line x1="72" y1="104" x2="62" y2="174" strokeWidth={3} />
      <Line x1="72" y1="104" x2="82" y2="174" strokeWidth={3} />
      <Line x1="208" y1="104" x2="198" y2="174" strokeWidth={3} />
      <Line x1="208" y1="104" x2="218" y2="174" strokeWidth={3} />

      {/* Base bar */}
      <Line x1="50" y1="174" x2="230" y2="174" strokeWidth={4} />

      {/* Pivot block at right end of pad */}
      <Rect x="216" y="98" width="14" height="14" fill={f} />
      <Circle cx="223" cy="105" r="3" fill={c} />

      {/* Lever arm hanging down from pivot */}
      <Line x1="223" y1="105" x2="276" y2="160" strokeWidth={5} />

      {/* Ankle roller (cylindrical pad) */}
      <Rect x="266" y="156" width="20" height="34" fill={f} />
      <Circle cx="276" cy="158" r="5" fill={f} />

      {/* Weight stack indicator on far right */}
      <Rect x="298" y="100" width="14" height="74" fill={f} />
      <Line x1="298" y1="116" x2="312" y2="116" strokeWidth={1.5} stroke={c} />
      <Line x1="298" y1="132" x2="312" y2="132" strokeWidth={1.5} stroke={c} />
      <Line x1="298" y1="148" x2="312" y2="148" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── Pec deck ─────────────────────────────────────────────────────────

export function PecDeckFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Vertical center post / backrest support */}
      <Line x1="160" y1="20" x2="160" y2="200" strokeWidth={4} />

      {/* Backrest pad */}
      <Rect x="142" y="60" width="36" height="100" fill={f} />

      {/* Seat */}
      <Rect x="128" y="160" width="64" height="16" fill={f} />
      {/* Seat support */}
      <Line x1="160" y1="176" x2="160" y2="200" strokeWidth={3} />

      {/* Two swing arms angling outward */}
      <Line x1="160" y1="80" x2="60" y2="50" strokeWidth={5} />
      <Line x1="160" y1="80" x2="260" y2="50" strokeWidth={5} />

      {/* Elbow pads / hand grips at end of arms */}
      <Rect x="44" y="40" width="22" height="32" fill={f} />
      <Rect x="254" y="40" width="22" height="32" fill={f} />

      {/* Pivot point at top of center post */}
      <Circle cx="160" cy="80" r="6" fill={f} />
      <Circle cx="160" cy="80" r="3" fill={c} />

      {/* Weight stacks on each side (visible behind) */}
      <Rect x="14" y="100" width="14" height="70" fill={f} />
      <Rect x="292" y="100" width="14" height="70" fill={f} />
      {Array.from({ length: 4 }).map((_, i) => (
        <React.Fragment key={i}>
          <Line
            x1="14"
            y1={114 + i * 12}
            x2="28"
            y2={114 + i * 12}
            strokeWidth={1.5}
            stroke={c}
          />
          <Line
            x1="292"
            y1={114 + i * 12}
            x2="306"
            y2={114 + i * 12}
            strokeWidth={1.5}
            stroke={c}
          />
        </React.Fragment>
      ))}
    </>
  );
}

// ─── Lat pulldown ─────────────────────────────────────────────────────

export function LatPulldownFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Tall vertical post on right */}
      <Line x1="240" y1="14" x2="240" y2="200" strokeWidth={4} />
      {/* Top horizontal arm extending left */}
      <Line x1="80" y1="14" x2="248" y2="14" strokeWidth={4} />
      {/* Left support diagonal */}
      <Line x1="80" y1="14" x2="80" y2="68" strokeWidth={4} />

      {/* Overhead pulley housing + wheel */}
      <Rect x="72" y="20" width="20" height="20" fill={f} />
      <Circle cx="82" cy="30" r="6" fill={c} />
      <Circle cx="82" cy="30" r="3" fill={f} />

      {/* Cable hanging down */}
      <Line x1="82" y1="40" x2="82" y2="86" strokeWidth={2} />
      {/* Cable swivel */}
      <Rect x="76" y="86" width="12" height="10" fill={f} />

      {/* Lat bar (long horizontal) with grip handles bent down */}
      <Line x1="20" y1="96" x2="146" y2="96" strokeWidth={4} />
      {/* Bent grips at ends */}
      <Path d="M 20 96 L 20 110 L 28 110" strokeWidth={3} fill="none" />
      <Path d="M 146 96 L 146 110 L 138 110" strokeWidth={3} fill="none" />

      {/* Seat with thigh pad */}
      <Rect x="160" y="160" width="78" height="16" fill={f} />
      {/* Thigh pad (raised bar across the seat) */}
      <Rect x="170" y="138" width="56" height="14" fill={f} />
      {/* Thigh pad post */}
      <Line x1="198" y1="152" x2="198" y2="160" strokeWidth={3} />
      {/* Seat support */}
      <Line x1="200" y1="176" x2="200" y2="200" strokeWidth={3} />

      {/* Weight stack on the right side */}
      <Rect x="260" y="60" width="20" height="120" fill={f} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Line
          key={i}
          x1="260"
          y1={76 + i * 16}
          x2="280"
          y2={76 + i * 16}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}
      {/* Pin indicator */}
      <Circle cx="284" cy="100" r="3" fill={c} />
      <Line x1="284" y1="100" x2="290" y2="100" strokeWidth={2} stroke={c} />

      {/* Base */}
      <Line x1="60" y1="200" x2="300" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Seated row machine ───────────────────────────────────────────────

export function SeatedRowFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Frame uprights — low post at left for pulley, higher post at right for stack */}
      <Line x1="32" y1="100" x2="32" y2="200" strokeWidth={4} />
      <Line x1="260" y1="40" x2="260" y2="200" strokeWidth={4} />

      {/* Bench/seat */}
      <Rect x="120" y="124" width="120" height="16" fill={f} />
      {/* Seat support */}
      <Line x1="160" y1="140" x2="160" y2="180" strokeWidth={3} />
      <Line x1="200" y1="140" x2="200" y2="180" strokeWidth={3} />

      {/* Chest pad / brace */}
      <Rect x="90" y="76" width="22" height="50" fill={f} />

      {/* Foot platform */}
      <Rect x="12" y="170" width="44" height="20" fill={f} />
      {/* Foot stripes */}
      <Line x1="22" y1="172" x2="22" y2="188" strokeWidth={1.5} stroke={c} />
      <Line x1="32" y1="172" x2="32" y2="188" strokeWidth={1.5} stroke={c} />
      <Line x1="42" y1="172" x2="42" y2="188" strokeWidth={1.5} stroke={c} />

      {/* Low pulley + cable */}
      <Rect x="24" y="104" width="16" height="16" fill={f} />
      <Circle cx="32" cy="112" r="4" fill={c} />
      <Line x1="40" y1="112" x2="118" y2="112" strokeWidth={2} />

      {/* V-handle attachment */}
      <Path d="M 118 112 L 108 102 L 108 122 Z" fill={f} />

      {/* Weight stack on right */}
      <Rect x="270" y="60" width="20" height="120" fill={f} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Line
          key={i}
          x1="270"
          y1={76 + i * 16}
          x2="290"
          y2={76 + i * 16}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}
      {/* Cable from pulley to stack (top routing) */}
      <Path d="M 32 104 L 32 50 L 260 50" strokeWidth={2} stroke={c} fill="none" />

      {/* Base */}
      <Line x1="14" y1="200" x2="306" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Chest press machine ──────────────────────────────────────────────

export function ChestPressFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Frame uprights */}
      <Line x1="36" y1="14" x2="36" y2="200" strokeWidth={4} />
      <Line x1="150" y1="40" x2="150" y2="200" strokeWidth={4} />

      {/* Backrest pad */}
      <Rect x="40" y="50" width="22" height="90" fill={f} />
      {/* Headrest */}
      <Rect x="40" y="34" width="22" height="16" fill={f} />

      {/* Seat */}
      <Rect x="40" y="140" width="78" height="16" fill={f} />

      {/* Pivot block in front of seat */}
      <Rect x="146" y="80" width="14" height="22" fill={f} />
      <Circle cx="153" cy="91" r="3" fill={c} />

      {/* Two press arms angled forward */}
      <Line x1="153" y1="91" x2="244" y2="76" strokeWidth={5} />
      <Line x1="153" y1="91" x2="244" y2="106" strokeWidth={5} />

      {/* Handles at end of arms */}
      <Rect x="240" y="60" width="14" height="48" fill={f} />
      <Line x1="240" y1="80" x2="254" y2="80" strokeWidth={2} stroke={c} />

      {/* Weight stack */}
      <Rect x="270" y="60" width="20" height="120" fill={f} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Line
          key={i}
          x1="270"
          y1={76 + i * 16}
          x2="290"
          y2={76 + i * 16}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}

      {/* Base */}
      <Line x1="14" y1="200" x2="306" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Shoulder press machine ───────────────────────────────────────────

export function ShoulderPressFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Frame uprights */}
      <Line x1="60" y1="14" x2="60" y2="200" strokeWidth={4} />
      <Line x1="200" y1="14" x2="200" y2="200" strokeWidth={4} />
      {/* Top crossbar */}
      <Line x1="60" y1="14" x2="200" y2="14" strokeWidth={4} />

      {/* Backrest pad */}
      <Rect x="106" y="80" width="48" height="60" fill={f} />
      {/* Seat */}
      <Rect x="96" y="140" width="68" height="16" fill={f} />
      {/* Seat support */}
      <Line x1="130" y1="156" x2="130" y2="200" strokeWidth={3} />

      {/* Two vertical press arms */}
      <Line x1="82" y1="20" x2="82" y2="92" strokeWidth={5} />
      <Line x1="178" y1="20" x2="178" y2="92" strokeWidth={5} />
      {/* Handles at top */}
      <Rect x="68" y="14" width="28" height="12" fill={f} />
      <Rect x="164" y="14" width="28" height="12" fill={f} />

      {/* Pivot blocks at bottom of arms */}
      <Circle cx="82" cy="92" r="5" fill={f} />
      <Circle cx="82" cy="92" r="2" fill={c} />
      <Circle cx="178" cy="92" r="5" fill={f} />
      <Circle cx="178" cy="92" r="2" fill={c} />

      {/* Weight stack */}
      <Rect x="226" y="60" width="20" height="120" fill={f} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Line
          key={i}
          x1="226"
          y1={76 + i * 16}
          x2="246"
          y2={76 + i * 16}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}

      {/* Base */}
      <Line x1="40" y1="200" x2="262" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Preacher bench ───────────────────────────────────────────────────

export function PreacherBenchFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Angled pad (large triangle) */}
      <Polygon points="100,200 220,200 220,60" fill={f} />
      {/* Inner edge line for thickness */}
      <Line x1="112" y1="200" x2="220" y2="80" strokeWidth={1.5} stroke={c} />

      {/* Seat at base of pad */}
      <Rect x="70" y="156" width="42" height="14" fill={f} />
      <Line x1="86" y1="170" x2="86" y2="200" strokeWidth={3} />

      {/* EZ bar resting on top edge of pad */}
      <Path d="M 96 60 L 200 60 L 212 50 L 232 70 L 252 50 L 272 70 L 284 60" strokeWidth={4} fill="none" />

      {/* Plates on each end of bar */}
      <Rect x="76" y="44" width="14" height="36" fill={f} />
      <Rect x="62" y="36" width="10" height="52" fill={f} />
      <Rect x="288" y="44" width="14" height="36" fill={f} />
      <Rect x="304" y="36" width="10" height="52" fill={f} />

      {/* Frame supports under pad */}
      <Line x1="100" y1="200" x2="100" y2="178" strokeWidth={3} />
      <Line x1="220" y1="200" x2="220" y2="60" strokeWidth={4} />
    </>
  );
}

// ─── GHR bench ────────────────────────────────────────────────────────

export function GhrBenchFig({ f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Frame: two angled supports forming an A-frame */}
      <Line x1="40" y1="200" x2="160" y2="80" strokeWidth={4} />
      <Line x1="280" y1="200" x2="160" y2="80" strokeWidth={4} />
      {/* Horizontal top frame */}
      <Line x1="120" y1="80" x2="200" y2="80" strokeWidth={4} />

      {/* Thigh pad (horizontal) */}
      <Rect x="118" y="60" width="84" height="18" fill={f} />

      {/* Knee pads (under thigh pad, angled forward) */}
      <Rect x="200" y="78" width="18" height="22" fill={f} />

      {/* Foot rollers — two pairs */}
      <Rect x="228" y="100" width="14" height="18" fill={f} />
      <Rect x="228" y="124" width="14" height="18" fill={f} />
      {/* Footplate */}
      <Polygon points="244,98 280,116 280,150 244,134" fill={f} />

      {/* Base */}
      <Line x1="20" y1="200" x2="296" y2="200" strokeWidth={5} />
      <Line x1="40" y1="200" x2="40" y2="190" strokeWidth={3} />
      <Line x1="280" y1="200" x2="280" y2="190" strokeWidth={3} />
    </>
  );
}

// ─── Back-extension bench ─────────────────────────────────────────────

export function BackExtensionFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two angled frame members (45° X-pattern) */}
      <Line x1="40" y1="200" x2="200" y2="40" strokeWidth={4} />
      <Line x1="140" y1="200" x2="280" y2="60" strokeWidth={4} />
      {/* Cross brace */}
      <Line x1="90" y1="150" x2="220" y2="120" strokeWidth={3} />

      {/* Hip pad at top of upper support */}
      <Rect x="192" y="32" width="50" height="16" fill={f} />
      <Polygon points="242,32 260,40 260,56 242,48" fill={f} />

      {/* Ankle rollers at the base */}
      <Rect x="34" y="170" width="16" height="20" fill={f} />
      <Rect x="34" y="148" width="16" height="20" fill={f} />

      {/* Adjustment markers */}
      <Line x1="96" y1="120" x2="100" y2="116" strokeWidth={1.5} stroke={c} />
      <Line x1="110" y1="110" x2="114" y2="106" strokeWidth={1.5} stroke={c} />

      {/* Base */}
      <Line x1="20" y1="200" x2="280" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Calf-raise machine (standing) ────────────────────────────────────

export function CalfRaiseFig({ f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Vertical uprights */}
      <Line x1="80" y1="14" x2="80" y2="200" strokeWidth={4} />
      <Line x1="240" y1="14" x2="240" y2="200" strokeWidth={4} />
      {/* Top crossbar */}
      <Line x1="80" y1="14" x2="240" y2="14" strokeWidth={4} />

      {/* Shoulder pads (two horizontal cylindrical pads near top) */}
      <Rect x="92" y="50" width="60" height="20" fill={f} />
      <Rect x="168" y="50" width="60" height="20" fill={f} />
      {/* Pad supports going down to pivot */}
      <Line x1="120" y1="70" x2="120" y2="130" strokeWidth={3} />
      <Line x1="200" y1="70" x2="200" y2="130" strokeWidth={3} />

      {/* Foot step block (raised platform) */}
      <Rect x="100" y="160" width="120" height="16" fill={f} />
      <Rect x="120" y="176" width="80" height="12" fill={f} />

      {/* Weight horns on each side (plate-loaded variant) */}
      <Line x1="80" y1="100" x2="40" y2="100" strokeWidth={4} />
      <Rect x="30" y="84" width="14" height="34" fill={f} />
      <Rect x="14" y="74" width="10" height="54" fill={f} />

      <Line x1="240" y1="100" x2="280" y2="100" strokeWidth={4} />
      <Rect x="276" y="84" width="14" height="34" fill={f} />
      <Rect x="296" y="74" width="10" height="54" fill={f} />

      {/* Base */}
      <Line x1="60" y1="200" x2="260" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Machines (generic) ───────────────────────────────────────────────

export function MachineFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Main cabinet */}
      <Rect x="60" y="40" width="120" height="140" fill={f} />
      {/* Cabinet face panel */}
      <Rect x="74" y="54" width="92" height="112" stroke={c} strokeWidth={1.5} fill="none" />

      {/* Weight stack indicators inside cabinet */}
      {Array.from({ length: 7 }).map((_, i) => (
        <Line
          key={i}
          x1="86"
          y1={70 + i * 14}
          x2="154"
          y2={70 + i * 14}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}
      {/* Pin selector */}
      <Circle cx="160" cy="98" r="4" fill={c} />
      <Line x1="160" y1="98" x2="172" y2="98" strokeWidth={2} stroke={c} />

      {/* Top pulley */}
      <Rect x="190" y="44" width="20" height="20" fill={f} />
      <Circle cx="200" cy="54" r="6" fill={c} />
      <Circle cx="200" cy="54" r="3" fill={f} />

      {/* Cable going down */}
      <Line x1="200" y1="64" x2="200" y2="140" strokeWidth={2} />

      {/* Handle */}
      <Rect x="190" y="140" width="20" height="12" fill={f} />
      <Path d="M 194 152 L 194 168 L 206 168 L 206 152" strokeWidth={2} fill="none" />

      {/* Adjustment arm extending out */}
      <Line x1="180" y1="60" x2="240" y2="60" strokeWidth={4} />
      <Circle cx="240" cy="60" r="5" fill={f} />

      {/* Base */}
      <Line x1="40" y1="200" x2="260" y2="200" strokeWidth={5} />
    </>
  );
}

// ─── Cables (functional trainer) ──────────────────────────────────────

export function CablesFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Tall vertical post (left) */}
      <Line x1="60" y1="14" x2="60" y2="200" strokeWidth={4} />
      <Rect x="50" y="14" width="20" height="186" stroke={c} strokeWidth={1.5} fill="none" />

      {/* Adjustable arm extending to upper right */}
      <Line x1="60" y1="40" x2="180" y2="30" strokeWidth={4} />
      {/* Adjustment notches on post */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Line
          key={i}
          x1="54"
          y1={50 + i * 18}
          x2="66"
          y2={50 + i * 18}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}

      {/* Pulley wheel at end of arm */}
      <Circle cx="180" cy="30" r="10" fill={f} />
      <Circle cx="180" cy="30" r="5" fill={c} />

      {/* Cable hanging down */}
      <Line x1="180" y1="40" x2="180" y2="120" strokeWidth={2} />

      {/* D-handle attachment */}
      <Path d="M 170 120 L 190 120 L 190 138 L 170 138 Z" fill={f} />
      <Circle cx="180" cy="130" r="4" stroke={c} fill="none" />

      {/* Weight stack inside post */}
      <Rect x="44" y="80" width="20" height="100" fill={f} />
      {Array.from({ length: 5 }).map((_, i) => (
        <Line
          key={i}
          x1="44"
          y1={96 + i * 16}
          x2="64"
          y2={96 + i * 16}
          strokeWidth={1.5}
          stroke={c}
        />
      ))}

      {/* Second post (functional-trainer dual stack — show smaller on right) */}
      <Line x1="260" y1="14" x2="260" y2="200" strokeWidth={4} />
      <Line x1="260" y1="40" x2="220" y2="30" strokeWidth={4} />
      <Circle cx="220" cy="30" r="8" fill={f} />
      <Circle cx="220" cy="30" r="3" fill={c} />

      {/* Base */}
      <Line x1="40" y1="200" x2="280" y2="200" strokeWidth={5} />
    </>
  );
}
