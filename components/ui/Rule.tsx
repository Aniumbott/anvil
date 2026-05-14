import React from 'react';
import { View } from 'react-native';
import { cn } from '@/lib/utils';

type RuleProps = {
  weight?: 'hairline' | 'standard' | 'thick';
  className?: string;
};

/**
 * Horizontal rule. The brutalist version of <hr>. Used to slice sections.
 */
export function Rule({ weight = 'standard', className }: RuleProps) {
  return (
    <View
      className={cn(
        'w-full bg-fg dark:bg-d-fg',
        weight === 'hairline' && 'h-px',
        weight === 'standard' && 'h-0.5',
        weight === 'thick' && 'h-1',
        className,
      )}
    />
  );
}

type TickScaleProps = {
  ticks?: number;
  filled?: number;
  className?: string;
};

/**
 * Industrial tick scale (like a ruler). Used to express progress/recovery/load
 * as a series of small marks. Filled ticks use accent color (status only).
 *
 *   ▮▮▮▮▮▮▮▮▮▯▯▯▯▯▯▯  60%
 */
export function TickScale({ ticks = 16, filled = 0, className }: TickScaleProps) {
  const clamped = Math.max(0, Math.min(ticks, filled));
  return (
    <View className={cn('flex-row items-center gap-0.5', className)}>
      {Array.from({ length: ticks }).map((_, i) => (
        <View
          key={i}
          className={cn(
            'h-3 w-1.5',
            i < clamped
              ? 'bg-fg dark:bg-d-fg'
              : 'bg-surface-2 dark:bg-d-surface-2',
          )}
        />
      ))}
    </View>
  );
}
