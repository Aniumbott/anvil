import React, { useRef } from 'react';
import { Animated, Pressable, View, type PressableProps } from 'react-native';
import { Label } from './Text';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';
import { durations } from '@/design/tokens';

export type IconActionChipProps = {
  /** A BrutalistIcons component (or any component with the {size,color,strokeWidth} signature). */
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  /** Short visible label shown beneath the icon. Keep to one word ideally. */
  label: string;
  /** Tap handler. Light haptic fires before this is called. */
  onPress: () => void;
  /** Optional explicit accessibility label. Defaults to the visible label. */
  accessibilityLabel?: string;
  /** Optional className passthrough for layout overrides (e.g. flex-1 in a row). */
  className?: string;
};

/**
 * Compact brutalist action chip: a thick-bordered square with an icon stacked
 * on top of a short label, sitting above an offset shadow that animates away
 * on press (mirrors the primary Button's brutalist press feedback).
 *
 * Designed for action rows where a full-width text Button would dominate the
 * surface. Used in the Coach and Body tabs to compress secondary actions
 * (Design / Plateau / Key, Mobility / Measure) into a single horizontal row
 * while staying readable — the visible label keeps the icon's meaning
 * obvious without needing to memorize the iconography.
 *
 * Shadow pattern (matches components/ui/Button.tsx):
 *   - Outer relative wrapper (carries flex-1 sizing for row layout)
 *   - Absolute-positioned ink shadow translated 4×4 behind the face
 *   - Pressable face wrapped in Animated.View; on press the face slides
 *     toward (4,4) to "settle into" the shadow — same visual rhythm as Button.
 *
 * Sized for ≥44pt touch targets (square shape, py-4 padding) and exposes
 * accessibilityRole="button" so TalkBack announces correctly.
 */
export function IconActionChip({
  icon: Icon,
  label,
  onPress,
  accessibilityLabel,
  className,
}: IconActionChipProps) {
  const colors = useColors();
  const translate = useRef(new Animated.Value(0)).current;

  const handlePressIn: PressableProps['onPressIn'] = () => {
    Animated.timing(translate, {
      toValue: 1,
      duration: durations.pressFeedback,
      useNativeDriver: true,
    }).start();
  };
  const handlePressOut: PressableProps['onPressOut'] = () => {
    Animated.timing(translate, {
      toValue: 0,
      duration: durations.pressFeedback,
      useNativeDriver: true,
    }).start();
  };

  const offset = translate.interpolate({ inputRange: [0, 1], outputRange: [0, 4] });

  return (
    <View className={cn('relative flex-1', className)}>
      {/* Offset shadow — ink-on-cream contrasts strongly with the cream
          page AND the cream button face. Matches Button.secondary's
          shadow palette so chip and primary buttons feel like siblings. */}
      <View
        aria-hidden
        className="absolute inset-0 bg-fg dark:bg-d-fg"
        style={{ transform: [{ translateX: 4 }, { translateY: 4 }] }}
      />
      <Animated.View style={{ transform: [{ translateX: offset }, { translateY: offset }] }}>
        <Pressable
          onPress={() => {
            haptic.light();
            onPress();
          }}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          android_ripple={null}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? label}
          className="border-2 border-fg dark:border-d-fg items-center justify-center py-4 gap-2 bg-bg dark:bg-d-bg"
        >
          <View>
            <Icon size={26} color={colors.fg} strokeWidth={2.5} />
          </View>
          <Label>{label}</Label>
        </Pressable>
      </Animated.View>
    </View>
  );
}
