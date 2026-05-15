import React from 'react';
import Svg, { Rect, Line, Polygon, Path } from 'react-native-svg';
import type { Equipment } from '@/lib/types';

/**
 * Hand-drawn brutalist illustrations for every equipment slug. Renders as a
 * single inline SVG keyed off the slug. Style rules match
 * `components/ui/icons/BrutalistIcons.tsx`:
 *
 *   - 240 × 160 viewBox (landscape — most equipment reads side-on)
 *   - 3 px stroke, square caps, miter joins
 *   - Rect / Line / Polygon / Path only. No <Circle>, no Bezier curves
 *   - Filled rects for plates, stacks, and weight elements
 *   - Stroke-only for frames, cables, and figures
 *
 * Where a curve is unavoidable (bells, plyo balls), it's approximated with
 * a polygon to stay inside the brutalist line.
 */

type Props = {
  slug: Equipment;
  size?: number;
  color?: string;
  /** Tint for filled bodies (plates, weight stacks). Defaults to color. */
  fill?: string;
  strokeWidth?: number;
};

const VW = 240;
const VH = 160;

const baseStroke = {
  fill: 'none' as const,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
};

export function EquipmentIllustration({
  slug,
  size = 200,
  color = '#0A0A0A',
  fill,
  strokeWidth = 3,
}: Props) {
  const height = (size * VH) / VW;
  const f = fill ?? color;

  return (
    <Svg
      width={size}
      height={height}
      viewBox={`0 0 ${VW} ${VH}`}
      stroke={color}
      strokeWidth={strokeWidth}
      {...baseStroke}
    >
      {render(slug, color, f)}
    </Svg>
  );
}

function render(slug: Equipment, c: string, f: string): React.ReactNode {
  switch (slug) {
    // ─── Free weights ───────────────────────────────────────────────────

    case 'barbell':
      return (
        <>
          {/* Bar */}
          <Line x1="14" y1="80" x2="226" y2="80" />
          {/* Left plates: outer big, mid, inner */}
          <Rect x="14" y="40" width="14" height="80" fill={f} />
          <Rect x="32" y="52" width="10" height="56" fill={f} />
          <Rect x="46" y="64" width="6" height="32" fill={f} />
          {/* Right plates: inner, mid, outer */}
          <Rect x="188" y="64" width="6" height="32" fill={f} />
          <Rect x="198" y="52" width="10" height="56" fill={f} />
          <Rect x="212" y="40" width="14" height="80" fill={f} />
          {/* Collars (thin) */}
          <Line x1="55" y1="68" x2="55" y2="92" />
          <Line x1="185" y1="68" x2="185" y2="92" />
        </>
      );

    case 'dumbbells':
      return (
        <>
          {/* Single dumbbell rendered larger. */}
          <Line x1="64" y1="80" x2="176" y2="80" />
          {/* Left plates */}
          <Rect x="46" y="46" width="14" height="68" fill={f} />
          <Rect x="64" y="58" width="10" height="44" fill={f} />
          {/* Right plates */}
          <Rect x="166" y="58" width="10" height="44" fill={f} />
          <Rect x="180" y="46" width="14" height="68" fill={f} />
          {/* Knurl marks on grip */}
          <Line x1="92" y1="73" x2="92" y2="87" />
          <Line x1="104" y1="73" x2="104" y2="87" />
          <Line x1="120" y1="73" x2="120" y2="87" />
          <Line x1="136" y1="73" x2="136" y2="87" />
          <Line x1="148" y1="73" x2="148" y2="87" />
        </>
      );

    case 'ez-bar':
      return (
        <>
          {/* Zigzag bar — 4 segments mimicking the bends */}
          <Path d="M 14 80 L 80 80 L 96 64 L 112 96 L 128 64 L 144 96 L 160 80 L 226 80" />
          {/* Plates */}
          <Rect x="14" y="50" width="12" height="60" fill={f} />
          <Rect x="30" y="60" width="8" height="40" fill={f} />
          <Rect x="202" y="60" width="8" height="40" fill={f} />
          <Rect x="214" y="50" width="12" height="60" fill={f} />
        </>
      );

    case 'trap-bar':
      return (
        <>
          {/* Hexagonal frame viewed from above */}
          <Polygon points="60,80 90,40 150,40 180,80 150,120 90,120" />
          {/* Handles inside frame (left + right neutral grip) */}
          <Rect x="100" y="72" width="14" height="16" fill={f} />
          <Rect x="126" y="72" width="14" height="16" fill={f} />
          {/* Sleeve stubs with plate stacks (top + bottom outside hex) */}
          <Rect x="100" y="20" width="40" height="14" fill={f} />
          <Rect x="100" y="126" width="40" height="14" fill={f} />
        </>
      );

    case 'kettlebells':
      return (
        <>
          {/* Handle */}
          <Path d="M 96 40 L 96 64 L 144 64 L 144 40" />
          {/* Bell body — polygon approximating round-bottom shape */}
          <Polygon
            points="100,64 140,64 156,74 162,90 162,116 152,134 88,134 78,116 78,90 84,74"
            fill={f}
            stroke={c}
          />
        </>
      );

    case 'plates':
      return (
        <>
          {/* Stack of 4 plates viewed side-on with center hole line */}
          <Rect x="40" y="40" width="160" height="20" fill={f} />
          <Rect x="40" y="68" width="160" height="20" fill={f} />
          <Rect x="40" y="96" width="160" height="20" fill={f} />
          <Rect x="40" y="124" width="160" height="20" fill={f} />
          {/* Center hole line (50mm sleeve hint) */}
          <Line x1="116" y1="36" x2="116" y2="148" stroke={c} />
          <Line x1="124" y1="36" x2="124" y2="148" stroke={c} />
        </>
      );

    // ─── Machines ──────────────────────────────────────────────────────

    case 'smith-machine':
      return (
        <>
          {/* Vertical rails */}
          <Line x1="50" y1="14" x2="50" y2="146" />
          <Line x1="190" y1="14" x2="190" y2="146" />
          {/* Top crossbar */}
          <Line x1="40" y1="14" x2="200" y2="14" />
          {/* Base */}
          <Line x1="30" y1="146" x2="210" y2="146" />
          <Line x1="30" y1="146" x2="30" y2="152" />
          <Line x1="210" y1="146" x2="210" y2="152" />
          {/* Bar with plates */}
          <Line x1="40" y1="80" x2="200" y2="80" />
          <Rect x="38" y="60" width="14" height="40" fill={f} />
          <Rect x="188" y="60" width="14" height="40" fill={f} />
          {/* Lock hooks (small marks on rails) */}
          <Line x1="42" y1="50" x2="58" y2="50" />
          <Line x1="42" y1="100" x2="58" y2="100" />
          <Line x1="182" y1="50" x2="198" y2="50" />
          <Line x1="182" y1="100" x2="198" y2="100" />
        </>
      );

    case 'hack-squat':
      return (
        <>
          {/* Angled main rail (~30° from horizontal) */}
          <Line x1="40" y1="146" x2="200" y2="40" />
          {/* Parallel rail */}
          <Line x1="60" y1="146" x2="220" y2="40" />
          {/* Sled / shoulder pad block on the rail */}
          <Polygon points="120,98 180,58 200,72 140,112" fill={f} />
          {/* Footplate at bottom */}
          <Rect x="22" y="138" width="40" height="14" fill={f} />
          {/* Base */}
          <Line x1="14" y1="152" x2="226" y2="152" />
        </>
      );

    case 'leg-press':
      return (
        <>
          {/* Angled rail ~45° */}
          <Line x1="34" y1="146" x2="210" y2="20" />
          <Line x1="50" y1="146" x2="226" y2="20" />
          {/* Sled (carriage) */}
          <Polygon points="120,98 170,62 196,78 146,114" fill={f} />
          {/* Footplate at top */}
          <Rect x="190" y="14" width="44" height="14" fill={f} />
          {/* Seat / backrest at bottom */}
          <Rect x="16" y="118" width="40" height="32" fill={f} />
          {/* Base */}
          <Line x1="10" y1="152" x2="100" y2="152" />
        </>
      );

    case 'leg-extension':
      return (
        <>
          {/* Seat box */}
          <Rect x="60" y="74" width="80" height="60" fill={f} />
          {/* Backrest */}
          <Rect x="60" y="40" width="20" height="40" fill={f} />
          {/* Lever arm */}
          <Line x1="140" y1="104" x2="200" y2="60" />
          {/* Shin pad at lever end */}
          <Rect x="194" y="50" width="16" height="22" fill={f} />
          {/* Pivot */}
          <Rect x="135" y="100" width="10" height="10" fill={f} />
          {/* Base */}
          <Line x1="40" y1="150" x2="160" y2="150" />
          <Line x1="40" y1="150" x2="40" y2="134" />
          <Line x1="160" y1="150" x2="160" y2="134" />
        </>
      );

    case 'leg-curl':
      return (
        <>
          {/* Horizontal bench (prone curl) */}
          <Rect x="40" y="70" width="120" height="20" fill={f} />
          {/* Headrest bump */}
          <Rect x="24" y="62" width="20" height="20" fill={f} />
          {/* Ankle pad lever arm */}
          <Line x1="160" y1="80" x2="206" y2="120" />
          {/* Ankle pad */}
          <Rect x="200" y="116" width="16" height="20" fill={f} />
          {/* Pivot */}
          <Rect x="155" y="76" width="10" height="10" fill={f} />
          {/* Legs of bench */}
          <Line x1="50" y1="90" x2="50" y2="148" />
          <Line x1="150" y1="90" x2="150" y2="148" />
          <Line x1="30" y1="148" x2="170" y2="148" />
        </>
      );

    case 'pec-deck':
      return (
        <>
          {/* Backrest */}
          <Rect x="100" y="40" width="40" height="80" fill={f} />
          {/* Left swing arm */}
          <Line x1="100" y1="70" x2="44" y2="50" />
          <Rect x="34" y="40" width="14" height="24" fill={f} />
          {/* Right swing arm */}
          <Line x1="140" y1="70" x2="196" y2="50" />
          <Rect x="192" y="40" width="14" height="24" fill={f} />
          {/* Seat */}
          <Rect x="92" y="120" width="56" height="14" fill={f} />
          {/* Base */}
          <Line x1="60" y1="150" x2="180" y2="150" />
        </>
      );

    case 'lat-pulldown':
      return (
        <>
          {/* Vertical post */}
          <Line x1="190" y1="14" x2="190" y2="146" />
          {/* Top crossbar */}
          <Line x1="120" y1="14" x2="220" y2="14" />
          {/* Pulley housing */}
          <Rect x="116" y="14" width="14" height="14" fill={f} />
          {/* Cable */}
          <Line x1="123" y1="28" x2="123" y2="64" />
          {/* Lat bar */}
          <Line x1="80" y1="64" x2="166" y2="64" />
          <Rect x="76" y="58" width="8" height="14" fill={f} />
          <Rect x="162" y="58" width="8" height="14" fill={f} />
          {/* Weight stack */}
          <Rect x="200" y="44" width="20" height="80" fill={f} />
          {/* Seat */}
          <Rect x="120" y="110" width="56" height="14" fill={f} />
          {/* Thigh pad */}
          <Rect x="130" y="90" width="36" height="10" fill={f} />
          {/* Base */}
          <Line x1="100" y1="146" x2="226" y2="146" />
        </>
      );

    case 'seated-row-machine':
      return (
        <>
          {/* Bench */}
          <Rect x="80" y="76" width="100" height="14" fill={f} />
          {/* Chest pad */}
          <Rect x="62" y="40" width="22" height="40" fill={f} />
          {/* Cable */}
          <Line x1="100" y1="86" x2="200" y2="86" />
          {/* Pulley on right */}
          <Rect x="200" y="80" width="14" height="14" fill={f} />
          {/* Weight stack */}
          <Rect x="216" y="44" width="20" height="80" fill={f} />
          {/* Handle */}
          <Rect x="92" y="82" width="8" height="12" fill={f} />
          {/* Base + legs */}
          <Line x1="80" y1="146" x2="180" y2="146" />
          <Line x1="100" y1="90" x2="100" y2="146" />
          <Line x1="160" y1="90" x2="160" y2="146" />
        </>
      );

    case 'chest-press-machine':
      return (
        <>
          {/* Backrest */}
          <Rect x="40" y="34" width="20" height="90" fill={f} />
          {/* Seat */}
          <Rect x="40" y="120" width="56" height="14" fill={f} />
          {/* Pivot block */}
          <Rect x="60" y="60" width="14" height="20" fill={f} />
          {/* Press arms angling forward */}
          <Line x1="74" y1="70" x2="170" y2="60" />
          <Line x1="74" y1="76" x2="170" y2="80" />
          {/* Handles */}
          <Rect x="164" y="50" width="10" height="40" fill={f} />
          {/* Frame */}
          <Line x1="32" y1="20" x2="32" y2="146" />
          <Line x1="32" y1="146" x2="180" y2="146" />
          {/* Weight stack on right */}
          <Rect x="190" y="40" width="20" height="84" fill={f} />
        </>
      );

    case 'shoulder-press-machine':
      return (
        <>
          {/* Backrest */}
          <Rect x="84" y="60" width="24" height="64" fill={f} />
          {/* Seat */}
          <Rect x="76" y="120" width="50" height="14" fill={f} />
          {/* Vertical press arms */}
          <Line x1="68" y1="20" x2="68" y2="76" />
          <Line x1="124" y1="20" x2="124" y2="76" />
          {/* Handles at top */}
          <Rect x="58" y="20" width="20" height="10" fill={f} />
          <Rect x="114" y="20" width="20" height="10" fill={f} />
          {/* Frame uprights */}
          <Line x1="38" y1="20" x2="38" y2="146" />
          <Line x1="154" y1="20" x2="154" y2="146" />
          <Line x1="30" y1="146" x2="162" y2="146" />
          {/* Weight stack */}
          <Rect x="180" y="40" width="20" height="84" fill={f} />
        </>
      );

    case 'preacher-bench':
      return (
        <>
          {/* Angled pad (triangle) */}
          <Polygon points="60,140 140,140 140,40" fill={f} />
          {/* Seat */}
          <Rect x="40" y="110" width="36" height="14" fill={f} />
          {/* Bar resting at top edge */}
          <Line x1="100" y1="40" x2="220" y2="40" />
          <Rect x="200" y="28" width="14" height="24" fill={f} />
          <Rect x="100" y="28" width="14" height="24" fill={f} />
          {/* Base */}
          <Line x1="30" y1="150" x2="170" y2="150" />
        </>
      );

    case 'ghr-bench':
      return (
        <>
          {/* Foot platform (angled box) */}
          <Polygon points="160,140 220,140 220,100 200,100" fill={f} />
          {/* Foot rollers */}
          <Rect x="180" y="90" width="14" height="14" fill={f} />
          <Rect x="180" y="118" width="14" height="14" fill={f} />
          {/* Thigh pad (angled) */}
          <Polygon points="40,140 160,140 140,100 60,100" fill={f} />
          {/* Pad cushion top */}
          <Rect x="60" y="92" width="80" height="10" fill={f} />
          {/* Base line */}
          <Line x1="20" y1="150" x2="226" y2="150" />
        </>
      );

    case 'back-extension-bench':
      return (
        <>
          {/* Angled supports (45°) */}
          <Line x1="40" y1="146" x2="160" y2="46" />
          <Line x1="100" y1="146" x2="220" y2="46" />
          {/* Hip pad at peak */}
          <Rect x="146" y="40" width="36" height="12" fill={f} />
          {/* Ankle rollers at base */}
          <Rect x="32" y="130" width="16" height="20" fill={f} />
          {/* Base bar */}
          <Line x1="20" y1="150" x2="220" y2="150" />
        </>
      );

    case 'calf-raise-machine':
      return (
        <>
          {/* Vertical frame uprights */}
          <Line x1="50" y1="14" x2="50" y2="146" />
          <Line x1="190" y1="14" x2="190" y2="146" />
          <Line x1="50" y1="14" x2="190" y2="14" />
          {/* Shoulder pads (two horizontal pads at top) */}
          <Rect x="60" y="40" width="50" height="14" fill={f} />
          <Rect x="130" y="40" width="50" height="14" fill={f} />
          {/* Foot block / step at bottom */}
          <Rect x="80" y="120" width="80" height="14" fill={f} />
          {/* Step block (raised platform under foot block) */}
          <Rect x="60" y="134" width="120" height="10" fill={f} />
          {/* Base */}
          <Line x1="30" y1="146" x2="210" y2="146" />
        </>
      );

    case 'machines':
      return (
        <>
          {/* Generic machine: cabinet + pulley + cable */}
          <Rect x="60" y="60" width="80" height="80" fill={f} />
          {/* Pulley at top */}
          <Rect x="156" y="50" width="14" height="14" fill={f} />
          {/* Cable */}
          <Line x1="163" y1="64" x2="163" y2="110" />
          {/* Handle */}
          <Rect x="156" y="110" width="14" height="8" fill={f} />
          {/* Weight stack indicators on cabinet */}
          <Line x1="74" y1="78" x2="126" y2="78" stroke={c} />
          <Line x1="74" y1="94" x2="126" y2="94" stroke={c} />
          <Line x1="74" y1="110" x2="126" y2="110" stroke={c} />
          <Line x1="74" y1="126" x2="126" y2="126" stroke={c} />
          {/* Base */}
          <Line x1="40" y1="146" x2="200" y2="146" />
        </>
      );

    // ─── Cables ────────────────────────────────────────────────────────

    case 'cables':
      return (
        <>
          {/* Tall vertical post */}
          <Line x1="60" y1="14" x2="60" y2="146" />
          {/* Adjustable arm (angled out) */}
          <Line x1="60" y1="50" x2="140" y2="40" />
          {/* Pulley wheel at end */}
          <Rect x="134" y="34" width="14" height="14" fill={f} />
          {/* Cable hanging down */}
          <Line x1="141" y1="48" x2="141" y2="110" />
          {/* D-handle */}
          <Polygon points="134,110 148,110 148,124 134,124" fill={f} />
          {/* Weight stack inside post */}
          <Rect x="180" y="60" width="22" height="80" fill={f} />
          {/* Post connecting stack */}
          <Line x1="170" y1="14" x2="170" y2="146" />
          {/* Base */}
          <Line x1="40" y1="146" x2="220" y2="146" />
        </>
      );

    // ─── Bodyweight + accessories ──────────────────────────────────────

    case 'bodyweight':
      return (
        <>
          {/* Pixel-style figure mid push-up */}
          {/* Head */}
          <Rect x="40" y="62" width="16" height="16" fill={f} />
          {/* Torso (horizontal plank) */}
          <Rect x="56" y="74" width="100" height="14" fill={f} />
          {/* Hips */}
          <Rect x="148" y="68" width="20" height="20" fill={f} />
          {/* Arms straight down */}
          <Line x1="64" y1="88" x2="64" y2="130" />
          <Line x1="78" y1="88" x2="78" y2="130" />
          {/* Legs straight back */}
          <Line x1="168" y1="88" x2="210" y2="130" />
          <Line x1="160" y1="88" x2="200" y2="130" />
          {/* Floor line */}
          <Line x1="20" y1="146" x2="226" y2="146" />
        </>
      );

    case 'pull-up-bar':
      return (
        <>
          {/* Top horizontal bar */}
          <Line x1="40" y1="36" x2="200" y2="36" />
          {/* Two vertical supports */}
          <Line x1="50" y1="36" x2="50" y2="146" />
          <Line x1="190" y1="36" x2="190" y2="146" />
          {/* Pixel figure hanging */}
          {/* Head */}
          <Rect x="112" y="40" width="16" height="16" fill={f} />
          {/* Hands gripping bar */}
          <Rect x="100" y="32" width="6" height="10" fill={f} />
          <Rect x="134" y="32" width="6" height="10" fill={f} />
          {/* Arms */}
          <Line x1="103" y1="42" x2="116" y2="56" />
          <Line x1="137" y1="42" x2="124" y2="56" />
          {/* Torso */}
          <Rect x="108" y="56" width="24" height="40" fill={f} />
          {/* Legs */}
          <Line x1="114" y1="96" x2="114" y2="130" />
          <Line x1="126" y1="96" x2="126" y2="130" />
          {/* Base */}
          <Line x1="30" y1="146" x2="210" y2="146" />
        </>
      );

    case 'dip-bar':
      return (
        <>
          {/* Two parallel bars (top horizontal lines) */}
          <Line x1="50" y1="50" x2="200" y2="50" />
          <Line x1="50" y1="74" x2="200" y2="74" />
          {/* Four uprights */}
          <Line x1="50" y1="50" x2="50" y2="146" />
          <Line x1="200" y1="50" x2="200" y2="146" />
          <Line x1="50" y1="74" x2="50" y2="146" stroke={c} />
          <Line x1="200" y1="74" x2="200" y2="146" stroke={c} />
          {/* Pixel figure on dip bar */}
          <Rect x="116" y="14" width="16" height="16" fill={f} />
          <Rect x="112" y="30" width="24" height="34" fill={f} />
          <Line x1="100" y1="40" x2="116" y2="46" />
          <Line x1="148" y1="40" x2="132" y2="46" />
          {/* Base */}
          <Line x1="30" y1="146" x2="220" y2="146" />
        </>
      );

    case 'bench':
      return (
        <>
          {/* Flat pad */}
          <Rect x="40" y="74" width="160" height="20" fill={f} />
          {/* Front legs (A-frame) */}
          <Line x1="60" y1="94" x2="50" y2="140" />
          <Line x1="60" y1="94" x2="70" y2="140" />
          {/* Back legs */}
          <Line x1="180" y1="94" x2="170" y2="140" />
          <Line x1="180" y1="94" x2="190" y2="140" />
          {/* Floor */}
          <Line x1="30" y1="146" x2="210" y2="146" />
          {/* Adjustment pin (small mark to imply incline capability) */}
          <Rect x="120" y="80" width="6" height="8" stroke={c} />
        </>
      );

    case 'bands':
      return (
        <>
          {/* Two anchor blocks */}
          <Rect x="20" y="68" width="14" height="24" fill={f} />
          <Rect x="206" y="68" width="14" height="24" fill={f} />
          {/* Stretched band — single thick wavy line approximated with segments */}
          <Path d="M 34 80 L 60 76 L 90 84 L 120 76 L 150 84 L 180 76 L 206 80" />
          {/* Lower copy (relaxed) for visual rhythm */}
          <Path d="M 34 100 L 60 96 L 90 104 L 120 96 L 150 104 L 180 96 L 206 100" />
          {/* Base */}
          <Line x1="14" y1="146" x2="226" y2="146" />
        </>
      );

    case 'suspension-trainer':
      return (
        <>
          {/* Anchor point at top */}
          <Rect x="110" y="14" width="20" height="8" fill={f} />
          <Line x1="100" y1="14" x2="140" y2="14" />
          {/* Two straps diagonally down */}
          <Line x1="120" y1="22" x2="60" y2="120" />
          <Line x1="120" y1="22" x2="180" y2="120" />
          {/* Handles at strap ends */}
          <Rect x="48" y="116" width="20" height="20" fill={f} />
          <Rect x="172" y="116" width="20" height="20" fill={f} />
          {/* Adjustment buckles on each strap */}
          <Rect x="88" y="64" width="10" height="10" fill={f} />
          <Rect x="142" y="64" width="10" height="10" fill={f} />
          {/* Floor */}
          <Line x1="14" y1="148" x2="226" y2="148" />
        </>
      );

    case 'medicine-ball':
      return (
        <>
          {/* Round-ish ball — 12-sided polygon (dodecagon) */}
          <Polygon
            points="120,30 156,38 180,60 188,90 180,120 156,142 120,150 84,142 60,120 52,90 60,60 84,38"
            fill={f}
          />
          {/* Seam line (one horizontal) */}
          <Line x1="60" y1="90" x2="180" y2="90" stroke={c} />
          {/* Floor */}
          <Line x1="20" y1="156" x2="220" y2="156" />
        </>
      );

    case 'slam-ball':
      return (
        <>
          {/* Dense ball — same shape but with hatch lines to imply density */}
          <Polygon
            points="120,30 156,38 180,60 188,90 180,120 156,142 120,150 84,142 60,120 52,90 60,60 84,38"
            fill={f}
          />
          {/* Cross-hatch hint (density) */}
          <Line x1="80" y1="74" x2="160" y2="74" stroke={c} />
          <Line x1="68" y1="100" x2="172" y2="100" stroke={c} />
          <Line x1="84" y1="126" x2="156" y2="126" stroke={c} />
          {/* Floor */}
          <Line x1="20" y1="156" x2="220" y2="156" />
        </>
      );

    case 'foam-roller':
      return (
        <>
          {/* Cylinder seen from side — long rectangle */}
          <Rect x="20" y="60" width="200" height="44" fill={f} />
          {/* End cap lines for cylinder feel */}
          <Line x1="32" y1="60" x2="32" y2="104" stroke={c} />
          <Line x1="208" y1="60" x2="208" y2="104" stroke={c} />
          {/* Texture lines (subtle) */}
          <Line x1="60" y1="76" x2="180" y2="76" stroke={c} />
          <Line x1="60" y1="88" x2="180" y2="88" stroke={c} />
          {/* Floor */}
          <Line x1="14" y1="146" x2="226" y2="146" />
        </>
      );

    case 'exercise-ball':
      return (
        <>
          {/* Large ball — bigger dodecagon */}
          <Polygon
            points="120,16 168,26 198,56 208,96 198,136 168,158 120,168 72,158 42,136 32,96 42,56 72,26"
            fill={f}
          />
          {/* Seam crosshair */}
          <Line x1="42" y1="96" x2="198" y2="96" stroke={c} />
          <Line x1="120" y1="16" x2="120" y2="168" stroke={c} />
        </>
      );

    case 'plyo-box':
      return (
        <>
          {/* Three-step box in perspective (single front face shown as stepped pyramid) */}
          {/* Bottom step */}
          <Rect x="40" y="120" width="160" height="30" fill={f} />
          {/* Middle step */}
          <Rect x="60" y="90" width="120" height="30" fill={f} />
          {/* Top step */}
          <Rect x="80" y="60" width="80" height="30" fill={f} />
          {/* Floor */}
          <Line x1="14" y1="152" x2="226" y2="152" />
          {/* Optional surface texture lines on top */}
          <Line x1="90" y1="70" x2="150" y2="70" stroke={c} />
          <Line x1="90" y1="80" x2="150" y2="80" stroke={c} />
        </>
      );

    case 'other':
      return (
        <>
          {/* Outline box with question-mark shape inside */}
          <Rect x="60" y="30" width="120" height="100" fill="none" />
          {/* "?" — built from straight lines */}
          <Line x1="100" y1="56" x2="140" y2="56" />
          <Line x1="140" y1="56" x2="140" y2="86" />
          <Line x1="120" y1="86" x2="140" y2="86" />
          <Line x1="120" y1="86" x2="120" y2="98" />
          <Rect x="116" y="106" width="10" height="10" fill={f} />
          {/* Floor */}
          <Line x1="20" y1="146" x2="220" y2="146" />
        </>
      );

    default:
      return null;
  }
}
