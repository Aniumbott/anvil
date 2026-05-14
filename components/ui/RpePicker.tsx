import React from 'react';
import { Pressable, View } from 'react-native';
import { Label, NumMono } from './Text';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';

const RPE_VALUES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10] as const;

export type RpePickerProps = {
  value?: number;
  onChange: (value: number | undefined) => void;
  /** Optional label rendered above. */
  label?: string;
  className?: string;
};

/**
 * Brutalist RPE selector — 9 cells (6 → 10 in 0.5 increments).
 *
 * Tap a value to select. Tap the currently-active value to clear (so users
 * can omit RPE without faking a number). Active cell inverts to ink.
 */
export function RpePicker({ value, onChange, label, className }: RpePickerProps) {
  return (
    <View className={cn('w-full', className)} accessibilityRole="adjustable">
      {label ? (
        <View className="flex-row items-baseline justify-between mb-2">
          <Label>{label}</Label>
          <NumMono className="text-muted-fg dark:text-d-muted-fg">
            {value !== undefined ? value.toFixed(1) : '—'}
          </NumMono>
        </View>
      ) : null}
      <View className="flex-row border-2 border-fg dark:border-d-border bg-bg dark:bg-d-bg">
        {RPE_VALUES.map((v, i) => {
          const active = value === v;
          const isLast = i === RPE_VALUES.length - 1;
          return (
            <Pressable
              key={v}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`RPE ${v}`}
              onPress={() => {
                haptic.selection();
                onChange(active ? undefined : v);
              }}
              android_ripple={null}
              className={cn(
                'flex-1 h-12 items-center justify-center',
                active && 'bg-fg dark:bg-d-fg',
                !isLast && 'border-r-2 border-fg dark:border-d-border',
              )}
            >
              <NumMono
                className={cn(
                  'font-mono-bold',
                  active ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg',
                )}
              >
                {v % 1 === 0 ? String(v) : v.toFixed(1)}
              </NumMono>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
