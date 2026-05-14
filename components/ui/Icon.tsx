import React from 'react';
import { type LucideIcon } from 'lucide-react-native';
import { brutalistIconProps, brutalistIconPropsBold } from '@/design/iconProps';

export type IconProps = {
  /** Any Lucide icon component, e.g. `Dumbbell`. */
  icon: LucideIcon;
  size?: number;
  /** Hex/rgb. Default `currentColor` so it inherits from parent text. */
  color?: string;
  /** `standard` (stroke 2.5) or `bold` (stroke 3). */
  weight?: 'standard' | 'bold';
  /** Optional NativeWind class for color-via-utility. */
  className?: string;
};

/**
 * Anvil's icon wrapper. Forces square line-caps and miter joins so the
 * geometry matches our 2px hard-edged borders. Use this everywhere instead
 * of importing Lucide icons directly.
 *
 * Examples:
 *   <Icon icon={Dumbbell} size={24} />
 *   <Icon icon={Settings} weight="bold" />
 *   <Icon icon={Activity} className="text-accent" />
 */
export function Icon({ icon: LucideIconComponent, size = 20, color, weight = 'standard', className }: IconProps) {
  const props = weight === 'bold' ? brutalistIconPropsBold : brutalistIconProps;
  return (
    <LucideIconComponent
      size={size}
      color={color}
      className={className}
      {...props}
    />
  );
}
