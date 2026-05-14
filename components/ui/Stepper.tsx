import React from 'react';
import { Pressable, View } from 'react-native';
import { NumL, Label } from './Text';
import { MinusBrut, PlusBrut } from './icons/BrutalistIcons';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';
import { useColors } from '@/design/theme';

export type StepperProps = {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  /** Increment per tap. */
  step?: number;
  min?: number;
  max?: number;
  /** Optional unit string rendered after the value, e.g. 'KG' or 'REPS'. */
  unit?: string;
  /** Optional callback when the central readout is long-pressed (open keypad sheet). */
  onLongPressValue?: () => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Brutalist stepper for fast set-logging.
 *
 * Layout: [ − ] [ value · unit ] [ + ]
 *
 * - 64dp tall, full-width
 * - 2px ink borders, hard edges, 0 radius
 * - Each tap: light haptic + onChange(value ± step)
 * - Long-press on the central readout: optional callback (open keypad sheet)
 * - Android ripple disabled — our active-bg flash is the press feedback
 */
export function Stepper({
  label,
  value,
  onChange,
  step = 2.5,
  min = -Infinity,
  max = Infinity,
  unit,
  onLongPressValue,
  disabled,
  className,
}: StepperProps) {
  const colors = useColors();

  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const dec = () => {
    if (disabled) return;
    haptic.light();
    onChange(clamp(value - step));
  };
  const inc = () => {
    if (disabled) return;
    haptic.light();
    onChange(clamp(value + step));
  };

  return (
    <View className={cn('w-full', className)} accessibilityRole="adjustable">
      {label ? <Label className="mb-2">{label}</Label> : null}
      <View
        className={cn(
          'flex-row h-16 border-2 border-fg dark:border-d-border bg-surface dark:bg-d-surface',
          disabled && 'opacity-40',
        )}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`decrease ${label ?? 'value'} by ${step}`}
          disabled={disabled}
          onPress={dec}
          android_ripple={{ color: 'transparent' }}
          className="w-16 items-center justify-center border-r-2 border-fg dark:border-d-border active:bg-fg dark:active:bg-d-fg"
        >
          <MinusBrut size={24} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
        <Pressable
          accessibilityRole="text"
          accessibilityLabel={`${label ?? 'value'} ${value}${unit ? ' ' + unit : ''}`}
          android_ripple={{ color: 'transparent' }}
          onLongPress={() => {
            if (onLongPressValue) {
              haptic.medium();
              onLongPressValue();
            }
          }}
          className="flex-1 flex-row items-baseline justify-center"
        >
          <NumL className="text-[40px] leading-[44px]">{formatValue(value)}</NumL>
          {unit ? (
            <Label className="ml-2 text-muted-fg dark:text-d-muted-fg">{unit}</Label>
          ) : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`increase ${label ?? 'value'} by ${step}`}
          disabled={disabled}
          onPress={inc}
          android_ripple={{ color: 'transparent' }}
          className="w-16 items-center justify-center border-l-2 border-fg dark:border-d-border active:bg-fg dark:active:bg-d-fg"
        >
          <PlusBrut size={24} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  );
}

function formatValue(v: number): string {
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(1);
}
