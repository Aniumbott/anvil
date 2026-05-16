import React from 'react';
import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { CloseBrut } from './icons/BrutalistIcons';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';

export type CloseButtonProps = {
  /** Accessibility label. Defaults to "Close". */
  label?: string;
  /** Icon size in pixels. Defaults to 22 (matches Caption row visual weight). */
  size?: number;
  /** Custom press handler. Defaults to router.back(). Useful when the caller
   *  needs to confirm-before-leave or close a sheet via state. */
  onPress?: () => void;
  /** Which haptic to fire on press. `null` = silent (use for screens where
   *  the button is part of a larger gesture). Defaults to 'light'. */
  hapticOnPress?: 'light' | 'medium' | null;
};

/**
 * Standard close button for screen headers.
 *
 * Bakes in:
 *   - hitSlop expanding the tap target to ~44pt (WCAG / iOS HIG / Material)
 *     while keeping the visual size compact (22pt icon + 4pt padding).
 *   - accessibilityRole="button" + label so TalkBack announces correctly.
 *   - android_ripple={null} so the brutalist look (no ripple) is preserved.
 *
 * Replaces the previous inline pattern that paired `className="p-1"` with a
 * 22pt icon, producing a ~30pt tap target — below the 44pt minimum.
 */
export function CloseButton({
  label = 'Close',
  size = 22,
  onPress,
  hapticOnPress = 'light',
}: CloseButtonProps) {
  const router = useRouter();
  const colors = useColors();

  const handlePress = () => {
    if (hapticOnPress === 'light') haptic.light();
    else if (hapticOnPress === 'medium') haptic.medium();
    if (onPress) onPress();
    else router.back();
  };

  return (
    <Pressable
      onPress={handlePress}
      android_ripple={null}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 11, bottom: 11, left: 11, right: 11 }}
      className="p-1"
    >
      <CloseBrut size={size} color={colors.fg} strokeWidth={2.5} />
    </Pressable>
  );
}
