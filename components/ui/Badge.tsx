import React from 'react';
import { View, type ViewProps } from 'react-native';
import { Label } from './Text';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'accent' | 'success' | 'warning' | 'destructive';

export type BadgeProps = ViewProps & {
  children: string;
  variant?: Variant;
  className?: string;
};

/**
 * Small status badge. THIS is where the accent color actually lives.
 * Used for: PR (personal record), DELOAD week, LIVE during active session,
 * WARNING signals, and similar narrow moments.
 *
 * Never use Badge as a button substitute. It is read-only signal.
 */
export function Badge({ children, variant = 'default', className, ...rest }: BadgeProps) {
  const variantClass: Record<Variant, string> = {
    default: 'border-fg dark:border-d-fg',
    accent: 'bg-accent border-accent dark:bg-d-accent dark:border-d-accent',
    success: 'bg-success border-success',
    warning: 'bg-warning border-warning',
    destructive: 'bg-destructive border-destructive',
  };

  const textColorClass: Record<Variant, string> = {
    default: 'text-fg dark:text-d-fg',
    accent: 'text-accent-fg dark:text-d-accent-fg',
    success: 'text-bg dark:text-d-bg',
    warning: 'text-bg dark:text-d-bg',
    destructive: 'text-bg dark:text-d-bg',
  };

  return (
    <View
      className={cn(
        'border-2 px-2 py-0.5',
        variantClass[variant],
        className,
      )}
      {...rest}
    >
      <Label className={textColorClass[variant]}>{children}</Label>
    </View>
  );
}
