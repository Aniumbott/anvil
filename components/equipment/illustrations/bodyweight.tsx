import React from 'react';
import { Rect, Line, Path, Circle, Ellipse, Polygon } from 'react-native-svg';

/**
 * Bodyweight + accessories illustrations. Includes the catchalls
 * (bodyweight, other) and the smaller equipment pieces — bands, balls,
 * boxes, foam roller, suspension trainer, pull-up / dip bars, flat bench.
 *
 * Curves are freely used where the equipment is round (balls, foam roller
 * end caps, bell-shaped objects). Everything stays ink-only.
 */

type Props = { c: string; f: string };

// ─── Bodyweight (figure doing push-up) ────────────────────────────────

export function BodyweightFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Head (circle) */}
      <Circle cx="60" cy="110" r="14" fill={f} />

      {/* Torso (plank position) */}
      <Polygon points="74,98 200,98 210,122 74,122" fill={f} />

      {/* Hip lift */}
      <Polygon points="200,92 230,92 234,126 200,126" fill={f} />

      {/* Arms vertical (push-up support) */}
      <Rect x="78" y="122" width="14" height="56" fill={f} />
      <Rect x="92" y="122" width="14" height="56" fill={f} />
      {/* Hands on floor */}
      <Rect x="72" y="178" width="22" height="6" fill={f} />
      <Rect x="92" y="178" width="22" height="6" fill={f} />

      {/* Legs extended back */}
      <Line x1="234" y1="118" x2="294" y2="180" strokeWidth={10} />
      <Line x1="234" y1="124" x2="294" y2="186" strokeWidth={10} />
      {/* Feet (toes pointed) */}
      <Rect x="288" y="180" width="14" height="8" fill={f} />

      {/* Floor accent under hands and feet */}
      <Line x1="60" y1="194" x2="306" y2="194" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── Pull-up bar (bar between two supports) ───────────────────────────

export function PullUpBarFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Wall plate / mount on each side */}
      <Rect x="20" y="20" width="14" height="120" fill={f} />
      <Rect x="286" y="20" width="14" height="120" fill={f} />
      {/* Mount bolts */}
      <Circle cx="27" cy="30" r="2" fill={c} />
      <Circle cx="27" cy="130" r="2" fill={c} />
      <Circle cx="293" cy="30" r="2" fill={c} />
      <Circle cx="293" cy="130" r="2" fill={c} />

      {/* Vertical supports */}
      <Line x1="34" y1="40" x2="60" y2="40" strokeWidth={4} />
      <Line x1="260" y1="40" x2="286" y2="40" strokeWidth={4} />
      {/* Diagonal braces */}
      <Line x1="34" y1="50" x2="60" y2="40" strokeWidth={3} />
      <Line x1="260" y1="40" x2="286" y2="50" strokeWidth={3} />

      {/* Top horizontal bar */}
      <Line x1="40" y1="40" x2="280" y2="40" strokeWidth={6} />

      {/* Knurl marks on bar */}
      {Array.from({ length: 10 }).map((_, i) => (
        <Line
          key={i}
          x1={80 + i * 16}
          y1="34"
          x2={80 + i * 16}
          y2="46"
          strokeWidth={1.5}
          stroke={c}
        />
      ))}

      {/* Hands gripping bar */}
      <Rect x="120" y="32" width="10" height="18" fill={f} />
      <Rect x="190" y="32" width="10" height="18" fill={f} />

      {/* Figure hanging — head + torso + legs */}
      <Circle cx="160" cy="62" r="10" fill={f} />
      {/* Arms (lines from hands to shoulders) */}
      <Line x1="125" y1="50" x2="150" y2="70" strokeWidth={5} />
      <Line x1="195" y1="50" x2="170" y2="70" strokeWidth={5} />
      {/* Torso */}
      <Rect x="148" y="70" width="24" height="50" fill={f} />
      {/* Legs */}
      <Line x1="154" y1="120" x2="148" y2="170" strokeWidth={6} />
      <Line x1="166" y1="120" x2="172" y2="170" strokeWidth={6} />
    </>
  );
}

// ─── Dip bar (parallel bars) ──────────────────────────────────────────

export function DipBarFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two parallel horizontal bars (one in front, one behind for depth) */}
      <Line x1="60" y1="80" x2="260" y2="80" strokeWidth={5} />
      <Line x1="80" y1="100" x2="280" y2="100" strokeWidth={5} />

      {/* Vertical supports — perspective: front pair lower, back pair higher */}
      <Line x1="60" y1="80" x2="60" y2="200" strokeWidth={4} />
      <Line x1="260" y1="80" x2="260" y2="200" strokeWidth={4} />
      <Line x1="80" y1="100" x2="80" y2="200" strokeWidth={4} stroke={c} />
      <Line x1="280" y1="100" x2="280" y2="200" strokeWidth={4} stroke={c} />

      {/* Bottom support beams connecting */}
      <Line x1="60" y1="200" x2="80" y2="200" strokeWidth={4} />
      <Line x1="260" y1="200" x2="280" y2="200" strokeWidth={4} />

      {/* Figure on dip bars */}
      <Circle cx="170" cy="44" r="10" fill={f} />
      {/* Torso (vertical) */}
      <Rect x="158" y="54" width="24" height="56" fill={f} />
      {/* Arms gripping bars */}
      <Line x1="150" y1="60" x2="120" y2="90" strokeWidth={5} />
      <Line x1="190" y1="60" x2="220" y2="90" strokeWidth={5} />
      {/* Hands on bars */}
      <Rect x="114" y="74" width="14" height="10" fill={f} />
      <Rect x="212" y="74" width="14" height="10" fill={f} />
      {/* Legs tucked / bent forward */}
      <Line x1="162" y1="110" x2="146" y2="150" strokeWidth={6} />
      <Line x1="178" y1="110" x2="194" y2="150" strokeWidth={6} />
    </>
  );
}

// ─── Bench (flat) ─────────────────────────────────────────────────────

export function BenchFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Pad (top surface) */}
      <Rect x="40" y="100" width="240" height="24" fill={f} />
      {/* Pad seam (vinyl style) */}
      <Line x1="48" y1="106" x2="272" y2="106" strokeWidth={1.5} stroke={c} />
      <Line x1="48" y1="118" x2="272" y2="118" strokeWidth={1.5} stroke={c} />

      {/* Bench head pad (smaller raised) */}
      <Rect x="232" y="88" width="48" height="14" fill={f} />

      {/* A-frame legs — front */}
      <Line x1="60" y1="124" x2="40" y2="184" strokeWidth={4} />
      <Line x1="60" y1="124" x2="80" y2="184" strokeWidth={4} />
      {/* Back */}
      <Line x1="240" y1="124" x2="220" y2="184" strokeWidth={4} />
      <Line x1="240" y1="124" x2="260" y2="184" strokeWidth={4} />

      {/* Floor feet */}
      <Rect x="30" y="184" width="60" height="6" fill={f} />
      <Rect x="210" y="184" width="60" height="6" fill={f} />

      {/* Mid support beam under pad (between A-frames) */}
      <Line x1="80" y1="140" x2="220" y2="140" strokeWidth={3} />

      {/* Adjustment pin (incline indicator) */}
      <Circle cx="180" cy="112" r="3" stroke={c} fill="none" />
    </>
  );
}

// ─── Bands (resistance band stretched) ────────────────────────────────

export function BandsFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Two anchor handles at ends */}
      <Path d="M 14 80 Q 14 60 34 60 L 50 60 L 50 100 L 34 100 Q 14 100 14 80 Z" fill={f} />
      <Path d="M 306 80 Q 306 60 286 60 L 270 60 L 270 100 L 286 100 Q 306 100 306 80 Z" fill={f} />

      {/* Stretched band — single thick line with slight bow */}
      <Path d="M 50 80 Q 160 70 270 80" strokeWidth={6} fill="none" />

      {/* A second band (looped / coiled) below — round loop */}
      <Ellipse cx="160" cy="160" rx="80" ry="14" strokeWidth={5} fill="none" />
      {/* Inner loop suggesting coil */}
      <Ellipse cx="160" cy="160" rx="70" ry="6" strokeWidth={3} stroke={c} fill="none" />

      {/* Tension indicator marks above stretched band */}
      <Line x1="100" y1="50" x2="100" y2="65" strokeWidth={1.5} stroke={c} />
      <Line x1="160" y1="46" x2="160" y2="62" strokeWidth={1.5} stroke={c} />
      <Line x1="220" y1="50" x2="220" y2="65" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── Suspension trainer (TRX-style) ──────────────────────────────────

export function SuspensionTrainerFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Ceiling line */}
      <Line x1="0" y1="14" x2="320" y2="14" strokeWidth={3} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Line key={i} x1={20 + i * 36} y1="6" x2={20 + i * 36} y2="14" strokeWidth={1.5} stroke={c} />
      ))}

      {/* Anchor strap at top */}
      <Rect x="150" y="14" width="20" height="14" fill={f} />
      {/* Anchor carabiner */}
      <Path d="M 160 28 L 160 36 L 156 40 L 164 40 L 160 36" strokeWidth={2} fill="none" />

      {/* Main strap junction */}
      <Polygon points="152,36 168,36 174,52 146,52" fill={f} />

      {/* Two straps angling down */}
      <Line x1="150" y1="52" x2="80" y2="160" strokeWidth={4} />
      <Line x1="170" y1="52" x2="240" y2="160" strokeWidth={4} />

      {/* Adjustment buckles on each strap */}
      <Rect x="112" y="98" width="16" height="14" fill={f} />
      <Rect x="194" y="98" width="16" height="14" fill={f} />

      {/* Handles at strap ends */}
      <Path d="M 60 160 Q 60 144 80 144 L 100 144 L 100 180 L 80 180 Q 60 180 60 160 Z" fill={f} />
      <Path d="M 260 160 Q 260 144 240 144 L 220 144 L 220 180 L 240 180 Q 260 180 260 160 Z" fill={f} />

      {/* Foot cradle straps (small loops at handles) */}
      <Circle cx="80" cy="190" r="6" stroke={c} fill="none" />
      <Circle cx="240" cy="190" r="6" stroke={c} fill="none" />
    </>
  );
}

// ─── Medicine ball ────────────────────────────────────────────────────

export function MedicineBallFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Ball (proper circle, large) */}
      <Circle cx="160" cy="112" r="80" fill={f} />

      {/* Equatorial seam */}
      <Path d="M 80 112 Q 160 100 240 112" strokeWidth={3} stroke={c} fill="none" />
      <Path d="M 80 112 Q 160 124 240 112" strokeWidth={1.5} stroke={c} fill="none" />

      {/* Two longitude seams */}
      <Path d="M 160 32 Q 130 112 160 192" strokeWidth={2} stroke={c} fill="none" />
      <Path d="M 160 32 Q 190 112 160 192" strokeWidth={2} stroke={c} fill="none" />

      {/* Weight label dot */}
      <Circle cx="160" cy="60" r="6" fill={c} />
      {/* Logo dot */}
      <Circle cx="190" cy="140" r="3" fill={c} />

      {/* Floor shadow */}
      <Ellipse cx="160" cy="194" rx="60" ry="3" fill={c} fillOpacity={0.3} />
    </>
  );
}

// ─── Slam ball ────────────────────────────────────────────────────────

export function SlamBallFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Ball (slightly squashed to suggest density) */}
      <Ellipse cx="160" cy="120" rx="80" ry="72" fill={f} />

      {/* Density cross-hatch (multiple texture lines) */}
      <Line x1="92" y1="84" x2="228" y2="84" strokeWidth={1.5} stroke={c} />
      <Line x1="84" y1="104" x2="236" y2="104" strokeWidth={1.5} stroke={c} />
      <Line x1="80" y1="124" x2="240" y2="124" strokeWidth={2} stroke={c} />
      <Line x1="84" y1="144" x2="236" y2="144" strokeWidth={1.5} stroke={c} />
      <Line x1="92" y1="164" x2="228" y2="164" strokeWidth={1.5} stroke={c} />

      {/* Vertical seams (heavier than med ball — show density) */}
      <Path d="M 160 52 Q 132 120 160 188" strokeWidth={2} stroke={c} fill="none" />
      <Path d="M 160 52 Q 188 120 160 188" strokeWidth={2} stroke={c} fill="none" />

      {/* Impact indicators (small marks at top, suggesting slam direction) */}
      <Line x1="146" y1="46" x2="142" y2="36" strokeWidth={2} stroke={c} />
      <Line x1="160" y1="44" x2="160" y2="32" strokeWidth={2} stroke={c} />
      <Line x1="174" y1="46" x2="178" y2="36" strokeWidth={2} stroke={c} />

      {/* Floor shadow (heavier than med ball — dead weight) */}
      <Ellipse cx="160" cy="196" rx="68" ry="3" fill={c} fillOpacity={0.5} />
    </>
  );
}

// ─── Foam roller ──────────────────────────────────────────────────────

export function FoamRollerFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Cylinder body */}
      <Rect x="40" y="80" width="240" height="80" fill={f} />
      {/* Left end cap (ellipse for cylinder feel) */}
      <Ellipse cx="40" cy="120" rx="10" ry="40" fill={f} stroke={c} strokeWidth={3} />
      {/* Right end cap */}
      <Ellipse cx="280" cy="120" rx="10" ry="40" fill={f} stroke={c} strokeWidth={3} />

      {/* Texture lines (high-density foam markings) */}
      <Line x1="60" y1="100" x2="260" y2="100" strokeWidth={1.5} stroke={c} />
      <Line x1="60" y1="120" x2="260" y2="120" strokeWidth={1.5} stroke={c} />
      <Line x1="60" y1="140" x2="260" y2="140" strokeWidth={1.5} stroke={c} />

      {/* Texture dots (trigger-point style) */}
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 12 }).map((_, col) => (
          <Circle
            key={`${row}-${col}`}
            cx={60 + col * 18}
            cy={90 + row * 14}
            r={1.5}
            fill={c}
          />
        )),
      )}
    </>
  );
}

// ─── Exercise ball (Swiss ball) ───────────────────────────────────────

export function ExerciseBallFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Large ball — circle */}
      <Circle cx="160" cy="120" r="90" fill={f} />

      {/* Cross seams */}
      <Path d="M 70 120 Q 160 96 250 120" strokeWidth={2} stroke={c} fill="none" />
      <Path d="M 70 120 Q 160 144 250 120" strokeWidth={2} stroke={c} fill="none" />

      <Path d="M 160 30 Q 124 120 160 210" strokeWidth={2} stroke={c} fill="none" />
      <Path d="M 160 30 Q 196 120 160 210" strokeWidth={2} stroke={c} fill="none" />

      {/* Highlight curve (suggesting roundness) */}
      <Path d="M 90 100 Q 110 80 140 76" strokeWidth={1.5} stroke={c} fill="none" />

      {/* Inflation valve */}
      <Rect x="156" y="26" width="8" height="6" fill={c} />

      {/* Floor shadow */}
      <Ellipse cx="160" cy="196" rx="70" ry="3" fill={c} fillOpacity={0.3} />
    </>
  );
}

// ─── Plyo box (stacked / 3-in-1) ──────────────────────────────────────

export function PlyoBoxFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Box drawn in isometric / 3D perspective — three visible faces */}

      {/* Front face */}
      <Polygon points="60,80 220,80 220,200 60,200" fill={f} />

      {/* Top face (perspective) */}
      <Polygon points="60,80 100,40 260,40 220,80" fill={f} stroke={c} strokeWidth={3} />

      {/* Side face (perspective) */}
      <Polygon points="220,80 260,40 260,160 220,200" fill={f} stroke={c} strokeWidth={3} />

      {/* Anti-slip texture on top face */}
      <Line x1="120" y1="68" x2="240" y2="68" strokeWidth={1.5} stroke={c} />
      <Line x1="130" y1="58" x2="250" y2="58" strokeWidth={1.5} stroke={c} />
      <Line x1="140" y1="48" x2="260" y2="48" strokeWidth={1.5} stroke={c} />

      {/* Front face — height labels (3-in-1 hint) */}
      <Line x1="60" y1="120" x2="220" y2="120" strokeWidth={1.5} stroke={c} />
      <Line x1="60" y1="160" x2="220" y2="160" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── Other (specialty / fallback) ─────────────────────────────────────

export function OtherFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Bordered box */}
      <Rect x="100" y="40" width="120" height="140" stroke={c} strokeWidth={4} fill="none" />

      {/* Question mark — built from straight strokes */}
      <Path
        d="M 142 78 Q 142 60 160 60 Q 186 60 186 78 Q 186 92 168 102 L 168 124"
        strokeWidth={5}
        fill="none"
      />
      <Rect x="160" y="138" width="14" height="14" fill={f} />

      {/* Corner detail accents (suggesting "not categorized") */}
      <Line x1="100" y1="40" x2="112" y2="40" strokeWidth={5} stroke={c} />
      <Line x1="100" y1="40" x2="100" y2="52" strokeWidth={5} stroke={c} />
      <Line x1="220" y1="180" x2="208" y2="180" strokeWidth={5} stroke={c} />
      <Line x1="220" y1="180" x2="220" y2="168" strokeWidth={5} stroke={c} />
    </>
  );
}
