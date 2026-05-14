import React from 'react';
import { View, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

export type CardProps = ViewProps & {
  className?: string;
  variant?: 'default' | 'accent' | 'flat';
};

/**
 * Brutalist surface. 2px border, 0 radius, no rounded edges anywhere.
 */
export function Card({ children, className, variant = 'default', ...rest }: CardProps) {
  return (
    <View
      className={cn(
        'border-2 p-4',
        variant === 'default' && 'bg-surface border-fg dark:bg-d-surface dark:border-d-border',
        variant === 'accent' &&
          'bg-accent border-fg dark:bg-d-accent dark:border-d-border',
        variant === 'flat' && 'bg-surface-2 border-transparent dark:bg-d-surface-2',
        className,
      )}
      {...rest}
    >
      {children}
    </View>
  );
}
