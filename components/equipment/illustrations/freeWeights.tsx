import React from 'react';
import { Rect, Line, Path, Polygon } from 'react-native-svg';

/**
 * Free-weight illustrations. Rendered inside an SVG with the parent setting
 * stroke color and width. Drawings use 320 × 220 viewBox.
 *
 * Style: detailed line-art blueprint with relaxed brutalist rules — circles
 * and Bezier curves are allowed where the equipment demands it (bells, ball
 * seams), but everything stays ink-only, no gradients, no shadows.
 */

type Props = { c: string; f: string };

// ─── Barbell ──────────────────────────────────────────────────────────
// Olympic bar: 20 kg / 2.2 m. Plates from outside-in: 45, 25, 10, 5, 2.5.

export function BarbellFig({ f }: Props) {
  return (
    <>
      {/* Floor line */}
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Bar */}
      <Line x1="14" y1="110" x2="306" y2="110" strokeWidth={5} />

      {/* Left plate stack (outside-in: 45, 25, 10, 5, 2.5) */}
      <Rect x="14" y="40" width="16" height="140" fill={f} />
      <Rect x="32" y="58" width="11" height="104" fill={f} />
      <Rect x="45" y="72" width="9" height="76" fill={f} />
      <Rect x="56" y="84" width="7" height="52" fill={f} />
      <Rect x="65" y="92" width="5" height="36" fill={f} />
      {/* Collar */}
      <Line x1="73" y1="92" x2="73" y2="128" strokeWidth={4} />
      <Line x1="78" y1="92" x2="78" y2="128" strokeWidth={4} />

      {/* Knurl marks on grip — short vertical strokes */}
      {Array.from({ length: 11 }).map((_, i) => (
        <Line
          key={i}
          x1={90 + i * 14}
          y1="103"
          x2={90 + i * 14}
          y2="117"
          strokeWidth={1.5}
        />
      ))}
      {/* Center knurl line markers (IPF rings) */}
      <Line x1="124" y1="100" x2="124" y2="120" strokeWidth={3} />
      <Line x1="196" y1="100" x2="196" y2="120" strokeWidth={3} />

      {/* Right collar */}
      <Line x1="242" y1="92" x2="242" y2="128" strokeWidth={4} />
      <Line x1="247" y1="92" x2="247" y2="128" strokeWidth={4} />
      {/* Right plate stack (mirror) */}
      <Rect x="250" y="92" width="5" height="36" fill={f} />
      <Rect x="257" y="84" width="7" height="52" fill={f} />
      <Rect x="266" y="72" width="9" height="76" fill={f} />
      <Rect x="277" y="58" width="11" height="104" fill={f} />
      <Rect x="290" y="40" width="16" height="140" fill={f} />
    </>
  );
}

// ─── Dumbbells ────────────────────────────────────────────────────────
// Hex dumbbell silhouette — most common gym style.

export function DumbbellsFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Grip rod */}
      <Line x1="98" y1="110" x2="222" y2="110" strokeWidth={6} />

      {/* Left hex weight head */}
      <Polygon
        points="56,70 98,70 110,98 110,122 98,150 56,150 44,122 44,98"
        fill={f}
      />
      {/* Right hex weight head */}
      <Polygon
        points="222,70 264,70 276,98 276,122 264,150 222,150 210,122 210,98"
        fill={f}
      />

      {/* Knurl marks on grip */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Line
          key={i}
          x1={120 + i * 12}
          y1="104"
          x2={120 + i * 12}
          y2="116"
          strokeWidth={1.5}
        />
      ))}

      {/* Detail edges inside hex (inner facets) */}
      <Line x1="56" y1="70" x2="56" y2="150" strokeWidth={1.5} stroke={c} />
      <Line x1="264" y1="70" x2="264" y2="150" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── EZ bar ───────────────────────────────────────────────────────────
// Cambered curl bar with W-shaped center bends.

export function EzBarFig({ f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Bar with zigzag in the center (W camber) */}
      <Path
        d="M 14 110 L 110 110 L 130 90 L 150 130 L 170 90 L 190 130 L 210 110 L 306 110"
        strokeWidth={5}
        fill="none"
      />

      {/* Left plate stack */}
      <Rect x="14" y="56" width="14" height="108" fill={f} />
      <Rect x="30" y="74" width="10" height="72" fill={f} />
      <Rect x="42" y="90" width="7" height="40" fill={f} />
      {/* Collar */}
      <Line x1="56" y1="92" x2="56" y2="128" strokeWidth={4} />

      {/* Right collar */}
      <Line x1="264" y1="92" x2="264" y2="128" strokeWidth={4} />
      {/* Right plate stack */}
      <Rect x="271" y="90" width="7" height="40" fill={f} />
      <Rect x="280" y="74" width="10" height="72" fill={f} />
      <Rect x="292" y="56" width="14" height="108" fill={f} />
    </>
  );
}

// ─── Trap bar ─────────────────────────────────────────────────────────
// Hexagonal frame viewed from above with plates on sleeve stubs.

export function TrapBarFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Hex frame */}
      <Polygon
        points="100,80 220,80 250,135 220,190 100,190 70,135"
        strokeWidth={4}
        fill="none"
      />
      {/* Inner secondary hex for thickness */}
      <Polygon
        points="110,90 210,90 234,135 210,180 110,180 86,135"
        strokeWidth={1.5}
        stroke={c}
        fill="none"
      />

      {/* Neutral-grip handles inside frame */}
      <Rect x="146" y="118" width="12" height="34" fill={f} />
      <Rect x="162" y="118" width="12" height="34" fill={f} />

      {/* Sleeve stubs left + right (perpendicular to frame, with plates) */}
      <Line x1="70" y1="135" x2="40" y2="135" strokeWidth={5} />
      <Rect x="22" y="108" width="14" height="54" fill={f} />
      <Rect x="10" y="92" width="10" height="86" fill={f} />

      <Line x1="250" y1="135" x2="280" y2="135" strokeWidth={5} />
      <Rect x="284" y="108" width="14" height="54" fill={f} />
      <Rect x="300" y="92" width="10" height="86" fill={f} />
    </>
  );
}

// ─── Kettlebell ───────────────────────────────────────────────────────
// Cast-iron bell with handle on top — uses Bezier curves for the bell.

export function KettlebellFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Handle (square C-shape) */}
      <Path
        d="M 132 80 L 132 56 Q 132 38 160 38 Q 188 38 188 56 L 188 80"
        strokeWidth={4}
        fill="none"
      />
      {/* Handle inside — gives the bell a "window" look */}
      <Path
        d="M 142 78 L 142 60 Q 142 50 160 50 Q 178 50 178 60 L 178 78"
        strokeWidth={2}
        stroke={c}
        fill={c}
        fillOpacity={0}
      />

      {/* Bell body — round-bottom with curves */}
      <Path
        d="M 132 80 Q 100 84 96 124 Q 92 168 132 184 L 188 184 Q 228 168 224 124 Q 220 84 188 80 Z"
        fill={f}
        strokeWidth={4}
      />

      {/* Highlight band (small accent on bell, just a horizontal line break) */}
      <Line x1="108" y1="142" x2="212" y2="142" strokeWidth={1.5} stroke={c} />
    </>
  );
}

// ─── Plates ────────────────────────────────────────────────────────────
// Stack of five plates: 45, 35, 25, 10, 5 from largest to smallest.

export function PlatesFig({ c, f }: Props) {
  return (
    <>
      <Line x1="0" y1="200" x2="320" y2="200" />

      {/* Plates stacked side-by-side, leaning slightly */}
      {/* 45 lb — largest */}
      <Rect x="30" y="40" width="24" height="150" fill={f} />
      {/* 35 lb */}
      <Rect x="62" y="55" width="22" height="135" fill={f} />
      {/* 25 lb */}
      <Rect x="92" y="75" width="20" height="115" fill={f} />
      {/* 10 lb */}
      <Rect x="120" y="100" width="18" height="90" fill={f} />
      {/* 5 lb */}
      <Rect x="146" y="120" width="16" height="70" fill={f} />
      {/* 2.5 lb */}
      <Rect x="170" y="140" width="14" height="50" fill={f} />

      {/* Center hole markers on each plate (50mm hole hints) */}
      <Rect x="38" y="110" width="8" height="10" fill={c} />
      <Rect x="69" y="115" width="8" height="10" fill={c} />
      <Rect x="98" y="125" width="8" height="10" fill={c} />
      <Rect x="125" y="135" width="8" height="10" fill={c} />
      <Rect x="150" y="150" width="8" height="10" fill={c} />

      {/* Loose change plates leaning next to stack */}
      <Polygon points="200,190 218,150 222,150 204,190" fill={f} />
      <Polygon points="226,190 242,160 246,160 230,190" fill={f} />
      <Polygon points="250,190 264,170 268,170 254,190" fill={f} />

      {/* Floor shadow accent */}
      <Line x1="20" y1="194" x2="280" y2="194" strokeWidth={2} />
    </>
  );
}
