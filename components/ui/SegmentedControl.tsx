import React from 'react';
import { Pressable, View } from 'react-native';
import { Label } from './Text';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  className?: string;
  accessibilityLabel?: string;
};

/**
 * Brutalist segmented control — N pressable cells inside a single 2px-bordered
 * frame, each cell separated by a 2px divider. The active cell inverts the
 * page (ink bg + cream text). Used in Settings for theme + units pickers.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  fullWidth = true,
  className,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      className={cn(
        'flex-row border-2 border-fg dark:border-d-fg',
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((opt, i) => {
        const active = opt.value === value;
        const isLast = i === options.length - 1;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={opt.label}
            onPress={() => {
              if (!active) haptic.selection();
              onChange(opt.value);
            }}
            android_ripple={{ color: 'transparent' }}
            className={cn(
              'flex-1 h-12 items-center justify-center',
              active && 'bg-fg dark:bg-d-fg',
              !isLast && 'border-r-2 border-fg dark:border-d-fg',
            )}
          >
            <Label
              className={
                active ? 'text-bg dark:text-d-bg' : 'text-fg dark:text-d-fg'
              }
            >
              {opt.label}
            </Label>
          </Pressable>
        );
      })}
    </View>
  );
}
