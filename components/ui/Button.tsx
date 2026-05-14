import React, { useRef } from 'react';
import { Pressable, type PressableProps, View, Animated, type AccessibilityRole } from 'react-native';
import { Label } from './Text';
import { cn } from '@/lib/utils';
import { durations } from '@/design/tokens';

type Variant = 'primary' | 'secondary' | 'destructive' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  children: string;
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  className?: string;
  accessibilityLabel?: string;
};

/**
 * Brutalist button — INK / PAPER inversion model.
 *
 * - primary    = ink bg, paper text (the dominant CTA — pure black in light mode, cream in dark)
 * - secondary  = paper bg, ink border, ink text (a clear but visually quieter alternative)
 * - destructive= deep-red bg, paper text (rare, only for delete confirmations)
 * - ghost      = transparent, ink text underlined on press
 *
 * NOTE: there is intentionally NO "accent" variant. The accent color is reserved
 * for status moments (PR badge, RPE meter, warnings) — not buttons. This keeps
 * the interface monochromatic and tool-like.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  loading,
  disabled,
  className,
  accessibilityLabel,
  onPressIn,
  onPressOut,
  ...rest
}: ButtonProps) {
  const translate = useRef(new Animated.Value(0)).current;

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    Animated.timing(translate, {
      toValue: 1,
      duration: durations.pressFeedback,
      useNativeDriver: true,
    }).start();
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    Animated.timing(translate, {
      toValue: 0,
      duration: durations.pressFeedback,
      useNativeDriver: true,
    }).start();
    onPressOut?.(e);
  };

  const offset = translate.interpolate({ inputRange: [0, 1], outputRange: [0, 4] });

  const sizeClass: Record<Size, string> = {
    sm: 'h-10 px-3',
    md: 'h-14 px-5',
    lg: 'h-16 px-6',
  };

  // Variant → surface + border. Primary INVERTS the page (ink bg on cream / cream bg on ink).
  const variantClass: Record<Variant, string> = {
    primary: 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg',
    secondary: 'bg-transparent border-fg dark:border-d-fg',
    destructive: 'bg-destructive border-destructive dark:bg-d-destructive dark:border-d-destructive',
    ghost: 'bg-transparent border-transparent',
  };

  // Variant → label color (the inversion target)
  const labelColorClass: Record<Variant, string> = {
    primary: 'text-bg dark:text-d-bg',
    secondary: 'text-fg dark:text-d-fg',
    destructive: 'text-bg dark:text-d-bg',
    ghost: 'text-fg dark:text-d-fg',
  };

  const showShadow = !disabled && variant !== 'ghost';

  return (
    <View className={cn('relative', fullWidth && 'w-full', className)}>
      {/* Hard offset shadow (no blur). Hidden when disabled or ghost. */}
      {showShadow && (
        <View
          aria-hidden
          className="absolute inset-0 bg-fg dark:bg-d-fg"
          style={{ transform: [{ translateX: 4 }, { translateY: 4 }] }}
        />
      )}
      <Animated.View style={{ transform: [{ translateX: offset }, { translateY: offset }] }}>
        <Pressable
          accessibilityRole={'button' as AccessibilityRole}
          accessibilityLabel={accessibilityLabel ?? children}
          accessibilityState={{ disabled: !!disabled, busy: !!loading }}
          disabled={disabled || loading}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          className={cn(
            'items-center justify-center border-2 active:opacity-100',
            sizeClass[size],
            variantClass[variant],
            disabled && 'opacity-40',
          )}
          {...rest}
        >
          <Label className={labelColorClass[variant]}>{loading ? 'WORKING…' : children}</Label>
        </Pressable>
      </Animated.View>
    </View>
  );
}
