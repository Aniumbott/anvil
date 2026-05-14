import React, { useRef } from 'react';
import { Pressable, type PressableProps, View, Animated, type AccessibilityRole } from 'react-native';
import { Label } from './Text';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';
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
  /** Override the default light haptic. Pass `null` to disable. */
  hapticOnPress?: 'light' | 'medium' | 'heavy' | 'success' | 'error' | null;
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
  hapticOnPress = 'light',
  onPress,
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

  const handlePress: PressableProps['onPress'] = (e) => {
    if (hapticOnPress) haptic[hapticOnPress]();
    onPress?.(e);
  };

  const offset = translate.interpolate({ inputRange: [0, 1], outputRange: [0, 4] });

  const sizeClass: Record<Size, string> = {
    sm: 'h-10 px-3',
    md: 'h-14 px-5',
    lg: 'h-16 px-6',
  };

  // NOTE: secondary uses bg-bg (the page color) rather than bg-transparent so
  // the offset black shadow doesn't bleed through the button face. A
  // transparent secondary with the shadow visible underneath produced
  // black-text-on-black-shadow invisibility — visually solid but missing labels.
  const variantClass: Record<Variant, string> = {
    primary: 'bg-fg border-fg dark:bg-d-fg dark:border-d-fg',
    secondary: 'bg-bg border-fg dark:bg-d-bg dark:border-d-fg',
    destructive: 'bg-destructive border-destructive dark:bg-d-destructive dark:border-d-destructive',
    ghost: 'bg-transparent border-transparent',
  };

  const labelColorClass: Record<Variant, string> = {
    primary: 'text-bg dark:text-d-bg',
    secondary: 'text-fg dark:text-d-fg',
    destructive: 'text-bg dark:text-d-bg',
    ghost: 'text-fg dark:text-d-fg',
  };

  // Shadow color must CONTRAST against BOTH the page (where the 4×4 sliver
  // shows through) AND the button face. For primary, the button is ink-on-
  // cream (light) or cream-on-ink (dark) — a mid-grey (muted-fg) hits both
  // contrast targets while staying monochromatic (no accent color spent
  // on chrome).
  //
  //   Light primary:  ink button   + pencil-grey shadow (#6B6863) on cream page
  //   Dark primary:   cream button + light-grey shadow (#8A8580) on ink page
  //
  // Secondary / destructive use ink shadow because their faces are cream / red
  // — both contrast strongly with ink and the cream page barely needs help.
  const shadowClass: Record<Variant, string> = {
    primary: 'bg-muted-fg dark:bg-d-muted-fg',
    secondary: 'bg-fg dark:bg-d-fg',
    destructive: 'bg-fg dark:bg-d-fg',
    ghost: '',
  };

  const showShadow = !disabled && variant !== 'ghost';

  return (
    <View className={cn('relative', fullWidth && 'w-full', className)}>
      {showShadow && (
        <View
          aria-hidden
          className={cn('absolute inset-0', shadowClass[variant])}
          style={{ transform: [{ translateX: 4 }, { translateY: 4 }] }}
        />
      )}
      <Animated.View style={{ transform: [{ translateX: offset }, { translateY: offset }] }}>
        <Pressable
          accessibilityRole={'button' as AccessibilityRole}
          accessibilityLabel={accessibilityLabel ?? children}
          accessibilityState={{ disabled: !!disabled, busy: !!loading }}
          disabled={disabled || loading}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          android_ripple={null}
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
