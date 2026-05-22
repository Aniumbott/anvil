import React from 'react';
import { Pressable, View, type AccessibilityActionEvent } from 'react-native';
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

/** Sanitize an Infinity-bounded value for accessibilityValue (which expects real numbers). */
function safeBound(v: number): number | undefined {
  return Number.isFinite(v) ? v : undefined;
}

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

  // Build accessibility actions for screen readers. TalkBack / VoiceOver
  // expose an "adjustable" element with increment/decrement gestures + an
  // optional custom action for the long-press keypad. The visual +/- buttons
  // are hidden from a11y so SR users get one clean adjustable element
  // instead of three nested buttons (the previous broken pattern).
  const a11yActions = [
    { name: 'increment', label: `increase by ${step}` },
    { name: 'decrement', label: `decrease by ${step}` },
    ...(onLongPressValue ? [{ name: 'activate', label: 'open keypad' }] : []),
  ];
  const handleA11yAction = (e: AccessibilityActionEvent) => {
    switch (e.nativeEvent.actionName) {
      case 'increment':
        inc();
        break;
      case 'decrement':
        dec();
        break;
      case 'activate':
        if (onLongPressValue) {
          haptic.medium();
          onLongPressValue();
        }
        break;
    }
  };

  return (
    <View
      className={cn('w-full', className)}
      accessibilityRole="adjustable"
      accessibilityLabel={`${label ?? 'value'}${unit ? ` (${unit})` : ''}`}
      accessibilityValue={{
        min: safeBound(min),
        max: safeBound(max),
        // Android's AccessibilityNodeInfo bridges `now` to a Java long.
        // Passing a fractional value (e.g. 79.5 kg, 7.25 h sleep) crashes
        // Hermes with "Loss of precision during arithmetic conversion".
        // The precise value is reported via `text` below; `now` only needs
        // to be a coarse integer for SR increment/decrement navigation.
        now: Math.round(value),
        text: `${formatValue(value)}${unit ? ' ' + unit : ''}`,
      }}
      accessibilityActions={a11yActions}
      onAccessibilityAction={handleA11yAction}
      accessibilityState={{ disabled: Boolean(disabled) }}
      accessibilityHint={onLongPressValue ? 'Long press the value to open the keypad.' : undefined}
    >
      {label ? <Label className="mb-2">{label}</Label> : null}
      <View
        className={cn(
          'flex-row h-16 border-2 border-fg dark:border-d-border bg-surface dark:bg-d-surface',
          disabled && 'opacity-40',
        )}
        // Hide the inner +/- + value Pressables from the a11y tree so SR
        // users see ONE adjustable element (the outer View). Sighted users
        // still get the visual buttons.
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Pressable
          disabled={disabled}
          onPress={dec}
          android_ripple={null}
          className="w-16 items-center justify-center border-r-2 border-fg dark:border-d-border active:bg-fg dark:active:bg-d-fg"
        >
          <MinusBrut size={24} color={colors.fg} strokeWidth={2.5} />
        </Pressable>
        <Pressable
          android_ripple={null}
          onLongPress={() => {
            if (onLongPressValue) {
              haptic.medium();
              onLongPressValue();
            }
          }}
          className="flex-1 flex-row items-baseline justify-center px-1"
        >
          {/* numberOfLines + adjustsFontSizeToFit so a double-digit value
              (e.g. 11, 12) in a narrow card column doesn't wrap to two
              lines and render as "1 / 1" — RN's default text behavior wraps
              when the glyphs exceed the available width. */}
          <NumL
            className="text-[40px] leading-[44px]"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
          >
            {formatValue(value)}
          </NumL>
          {unit ? (
            <Label className="ml-2 text-muted-fg dark:text-d-muted-fg" numberOfLines={1}>
              {unit}
            </Label>
          ) : null}
        </Pressable>
        <Pressable
          disabled={disabled}
          onPress={inc}
          android_ripple={null}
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
