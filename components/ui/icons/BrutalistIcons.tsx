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

/** Tab: Train — five-plate dumbbell. */
export function DumbbellBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      {/* Outer plates */}
      <Rect x="2" y="6" width="2" height="12" />
      <Rect x="20" y="6" width="2" height="12" />
      {/* Inner plates */}
      <Rect x="5" y="9" width="2" height="6" />
      <Rect x="17" y="9" width="2" height="6" />
      {/* Bar */}
      <Line x1="7" y1="12" x2="17" y2="12" />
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

/** Tab: Body — pixel-style human silhouette (head + torso + stance). */
export function BodyBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Rect x="9" y="2" width="6" height="6" />
      <Rect x="5" y="9" width="14" height="9" />
      <Line x1="9" y1="18" x2="9" y2="22" />
      <Line x1="15" y1="18" x2="15" y2="22" />
    </Svg>
  );
}

/** Tab: Coach — four-pointed star/spark, pure polygon. */
export function SparkBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Polygon points="12,2 14,10 22,12 14,14 12,22 10,14 2,12 10,10" />
    </Svg>
  );
}

/** Tab: You — square head + trapezoid shoulders. */
export function UserBrut({ size = 24, color = '#000', strokeWidth = 2 }: BrutIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={strokeWidth} {...baseProps}>
      <Rect x="8" y="3" width="8" height="8" />
      <Polygon points="4,21 4,16 20,16 20,21" />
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
