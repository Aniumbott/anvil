import React from 'react';
import Svg, { Rect, Line, Polygon, Path } from 'react-native-svg';

/**
 * Anvil's hand-drawn brutalist icon set.
 *
 * Why we ship our own: Lucide and most popular icon families have rounded
 * geometries drawn into the SVG paths (rounded rectangles for plates,
 * smooth curves for bodies, etc.). No stroke prop can change that — only
 * the path data itself.
 *
 * These icons use ONLY rectangles, straight lines, and polygons with miter
 * joins. Zero curves. 24×24 viewBox, 2px stroke, square line caps.
 *
 * Used for the bottom tab bar (highest visibility). Inline icons can
 * still reach for Lucide via <Icon /> where geometric purity matters less.
 */

type BrutIconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const baseProps = {
  fill: 'none' as const,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
};

type BrutTabIconProps = BrutIconProps & { filled?: boolean };

/** Tab: Train — proper dumbbell silhouette. */
export function DumbbellBrut({ size = 24, color = '#000', strokeWidth = 2, filled = false }: BrutTabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      {/* Left plate (large) */}
      <Rect x="2" y="7" width="4" height="10" fill={filled ? color : 'none'} />
      {/* Left collar */}
      <Rect x="6" y="10" width="2" height="4" fill={filled ? color : 'none'} />
      {/* Bar */}
      <Line x1="8" y1="12" x2="16" y2="12" strokeWidth={strokeWidth + 1} />
      {/* Right collar */}
      <Rect x="16" y="10" width="2" height="4" fill={filled ? color : 'none'} />
      {/* Right plate (large) */}
      <Rect x="18" y="7" width="4" height="10" fill={filled ? color : 'none'} />
    </Svg>
  );
}

/** Tab: Plan — squared calendar with binder marks. */
export function CalendarBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Rect x="3" y="5" width="18" height="16" />
      <Line x1="3" y1="10" x2="21" y2="10" />
      <Line x1="9" y1="10" x2="9" y2="21" />
      <Line x1="15" y1="10" x2="15" y2="21" />
      <Line x1="3" y1="15" x2="21" y2="15" />
      <Line x1="7" y1="3" x2="7" y2="7" />
      <Line x1="17" y1="3" x2="17" y2="7" />
    </Svg>
  );
}

/** Tab: Body — anatomical-ish figure with head, torso, arms, legs. */
export function BodyBrut({ size = 24, color = '#000', strokeWidth = 2, filled = false }: BrutTabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      {/* Head */}
      <Rect x="9" y="2" width="6" height="6" fill={filled ? color : 'none'} />
      {/* Torso */}
      <Rect x="8" y="9" width="8" height="8" fill={filled ? color : 'none'} />
      {/* Arms */}
      <Line x1="8" y1="10" x2="4" y2="15" />
      <Line x1="16" y1="10" x2="20" y2="15" />
      {/* Legs */}
      <Line x1="10" y1="17" x2="9" y2="22" />
      <Line x1="14" y1="17" x2="15" y2="22" />
    </Svg>
  );
}

/** Tab: Coach — chat bubble + sparkle (AI conversation). */
export function SparkBrut({ size = 24, color = '#000', strokeWidth = 2, filled = false }: BrutTabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      {/* Speech bubble with tail */}
      <Polygon points="3,4 21,4 21,16 9,16 5,20 5,16 3,16" fill={filled ? color : 'none'} />
      {/* Sparkle inside (always outlined for contrast on filled state) */}
      <Polygon points="13,7 14,9 16,10 14,11 13,13 12,11 10,10 12,9" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
    </Svg>
  );
}

/** Tab: Tools — calculator silhouette. */
export function ToolsBrut({ size = 24, color = '#000', strokeWidth = 2, filled = false }: BrutTabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      {/* Calculator body */}
      <Rect x="5" y="2" width="14" height="20" fill={filled ? color : 'none'} />
      {/* Display strip */}
      <Rect x="7" y="4" width="10" height="4" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      {/* Buttons (2×3 grid) */}
      <Rect x="7" y="10" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="11" y="10" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="15" y="10" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="7" y="14" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="11" y="14" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="15" y="14" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="7" y="18" width="6" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
      <Rect x="15" y="18" width="2" height="2" fill={filled ? '#FFFFFF' : 'none'} stroke={filled ? '#FFFFFF' : color} />
    </Svg>
  );
}

/** Tab: You — square head + trapezoid shoulders. */
export function UserBrut({ size = 24, color = '#000', strokeWidth = 2, filled = false }: BrutTabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Rect x="8" y="3" width="8" height="8" fill={filled ? color : 'none'} />
      <Polygon points="4,21 4,16 20,16 20,21" fill={filled ? color : 'none'} />
    </Svg>
  );
}

/** Inline: Plus stepper. */
export function PlusBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Line x1="12" y1="4" x2="12" y2="20" />
      <Line x1="4" y1="12" x2="20" y2="12" />
    </Svg>
  );
}

/** Inline: Minus stepper. */
export function MinusBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Line x1="4" y1="12" x2="20" y2="12" />
    </Svg>
  );
}

/** Inline: X close. */
export function CloseBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Line x1="5" y1="5" x2="19" y2="19" />
      <Line x1="19" y1="5" x2="5" y2="19" />
    </Svg>
  );
}

/** Inline: Checkmark. */
export function CheckBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Path d="M4 12 L10 18 L20 6" />
    </Svg>
  );
}

/** Empty-state glyph: grid (for Plan empty). */
export function GridBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Rect x="3" y="3" width="8" height="8" />
      <Rect x="13" y="3" width="8" height="8" />
      <Rect x="3" y="13" width="8" height="8" />
      <Rect x="13" y="13" width="8" height="8" />
    </Svg>
  );
}

/** Empty-state glyph: heart-rate / activity (for Body empty). */
export function PulseBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Path d="M2 12 L7 12 L9 7 L13 17 L15 12 L22 12" />
    </Svg>
  );
}

/** Empty-state glyph: message square (for Coach empty). */
export function MessageBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Polygon points="3,4 21,4 21,16 9,16 5,20 5,16 3,16" />
    </Svg>
  );
}
