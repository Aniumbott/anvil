import React, { forwardRef, useState } from 'react';
import {
  TextInput,
  type TextInputProps,
  View,
  type ViewProps,
} from 'react-native';
import { Label, BodySm, Caption } from './Text';
import { cn } from '@/lib/utils';
import { useColors } from '@/design/theme';

export type InputProps = TextInputProps & {
  label?: string;
  helper?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
};

/**
 * Brutalist text input.
 * - 2px ink border at rest. Focus: border becomes accent (brick).
 * - Error: destructive border + error text below.
 * - Label is ALWAYS visible above the field — never placeholder-only
 *   (per WCAG and our coding rules).
 * - Helper text is persistent below the field for hints.
 */
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, helper, error, required, containerClassName, onFocus, onBlur, className, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const colors = useColors();

  const accessibilityLabel =
    rest.accessibilityLabel ?? (label ? `${label}${required ? ', required' : ''}` : undefined);

  return (
    <View className={cn('w-full', containerClassName)}>
      {label ? (
        <View className="flex-row items-baseline mb-2">
          <Label>{label}</Label>
          {required ? (
            <Caption className="ml-1 text-accent dark:text-d-accent">required</Caption>
          ) : null}
        </View>
      ) : null}
      <TextInput
        ref={ref}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={helper}
        placeholderTextColor={colors.mutedFg}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className={cn(
          'h-14 px-4 border-2 font-sans text-body bg-surface dark:bg-d-surface',
          'text-fg dark:text-d-fg',
          focused
            ? 'border-accent dark:border-d-accent'
            : 'border-fg dark:border-d-border',
          error && 'border-destructive dark:border-d-destructive',
          className,
        )}
        {...rest}
      />
      {error ? (
        <BodySm
          accessibilityLiveRegion="polite"
          className="mt-1.5 text-destructive dark:text-d-destructive"
        >
          {error}
        </BodySm>
      ) : helper ? (
        <BodySm className="mt-1.5 text-muted-fg dark:text-d-muted-fg">{helper}</BodySm>
      ) : null}
    </View>
  );
});

/** Pure label + container for non-TextInput form rows (selects, custom controls). */
export function Field({
  label,
  helper,
  error,
  required,
  children,
  className,
  ...rest
}: ViewProps & {
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <View className={cn('w-full', className)} {...rest}>
      <View className="flex-row items-baseline mb-2">
        <Label>{label}</Label>
        {required ? <Caption className="ml-1 text-accent dark:text-d-accent">required</Caption> : null}
      </View>
      {children}
      {error ? (
        <BodySm
          accessibilityLiveRegion="polite"
          className="mt-1.5 text-destructive dark:text-d-destructive"
        >
          {error}
        </BodySm>
      ) : helper ? (
        <BodySm className="mt-1.5 text-muted-fg dark:text-d-muted-fg">{helper}</BodySm>
      ) : null}
    </View>
  );
}
