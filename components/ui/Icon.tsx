import React from 'react';
import { type LucideIcon } from 'lucide-react-native';
import { brutalistIconProps, brutalistIconPropsBold } from '@/design/iconProps';
import { useColors } from '@/design/theme';

export type IconProps = {
  /** Any Lucide icon component, e.g. `Settings`. */
  icon: LucideIcon;
  size?: number;
  /** Hex/rgb override. If not set, falls back to the current theme's `fg`. */
  color?: string;
  /** `standard` (stroke 2.5) or `bold` (stroke 3). */
  weight?: 'standard' | 'bold';
  /** Optional NativeWind class for additional styling (NOT color — color goes via prop). */
  className?: string;
};

/**
 * Anvil's icon wrapper for Lucide icons.
 *
 * - Forces square line-caps and miter joins (no rounded line endpoints).
 * - Defaults color to the theme foreground — React Native has no CSS color
 *   inheritance, so omitting `color` would otherwise render the icon as
 *   `currentColor` and produce an invisible element.
 *
 * NOTE: Lucide icons have rounded geometries drawn INTO the SVG paths
 * (e.g. rounded rectangles on the Dumbbell, smooth curves on Activity).
 * No stroke prop can change that. For places that absolutely need pure
 * geometric brutalism — like the tab bar — use the hand-drawn icons in
 * `./icons/BrutalistIcons.tsx` instead.
 */
export function Icon({
  icon: LucideIconComponent,
  size = 20,
  color,
  weight = 'standard',
  className,
}: IconProps) {
  const colors = useColors();
  const finalColor = color ?? colors.fg;
  const props = weight === 'bold' ? brutalistIconPropsBold : brutalistIconProps;
  return (
    <LucideIconComponent
      size={size}
      color={finalColor}
      className={className}
      {...props}
    />
  );
}
