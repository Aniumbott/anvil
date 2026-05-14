import React, { useRef } from 'react';
import { Pressable, type PressableProps, View, Animated, AccessibilityRole } from 'react-native';
import { Label } from './Text';
import { cn } from '@/lib/utils';
import { durations } from '@/design/tokens';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'destructive';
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
 * Brutalist button.
 * - 2px solid border, 0 radius
 * - Hard offset shadow when resting
 * - On press: element translates +(4,4), shadow hides → "mechanical press"
 * - UPPERCASE label, letter-spacing 0.15em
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

  const variantClass: Record<Variant, string> = {
    primary: 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg',
    accent: 'bg-accent border-accent dark:bg-d-accent dark:border-d-accent',
    secondary:
      'bg-transparent border-fg dark:border-d-fg',
    ghost: 'bg-transparent border-transparent',
    destructive: 'bg-destructive border-destructive dark:bg-d-destructive dark:border-d-destructive',
  };

  const labelColorClass: Record<Variant, string> = {
    primary: 'text-bg dark:text-d-bg',
    accent: 'text-accent-fg dark:text-d-accent-fg',
    secondary: 'text-fg dark:text-d-fg',
    ghost: 'text-fg dark:text-d-fg',
    destructive: 'text-accent-fg',
  };

  return (
    <View className={cn('relative', fullWidth && 'w-full', className)}>
      {/* Shadow underlay (hard offset, no blur) */}
      {!disabled && variant !== 'ghost' && (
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
