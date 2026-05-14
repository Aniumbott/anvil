import React from 'react';
import { View, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

export type CardProps = ViewProps & {
  className?: string;
  variant?: 'default' | 'inverted' | 'flat';
};

/**
 * Brutalist surface.
 * - default:  paper card with 2px ink border (the dominant variant)
 * - inverted: ink card with paper text (for "active set" / hero blocks)
 * - flat:     muted surface without border (for subtle grouping)
 */
export function Card({ children, className, variant = 'default', ...rest }: CardProps) {
  return (
    <View
      className={cn(
        'border-2 p-4',
        variant === 'default' && 'bg-surface border-fg dark:bg-d-surface dark:border-d-border',
        variant === 'inverted' &&
          'bg-fg border-fg dark:bg-d-fg dark:border-d-fg',
        variant === 'flat' && 'bg-surface-2 border-transparent dark:bg-d-surface-2',
        className,
      )}
      {...rest}
    >
      {children}
    </View>
  );
}
