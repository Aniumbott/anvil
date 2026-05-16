import React from 'react';
import { Pressable, View } from 'react-native';
import { Label } from './Text';
import { useColors } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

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
 * on top of a short label.
 *
 * Designed for action rows where a full-width text Button would dominate the
 * surface. Used in the Coach and Body tabs to compress secondary actions
 * (Design / Plateau / Key, Mobility / Measure) into a single horizontal row
 * while staying readable — the visible label keeps the icon's meaning
 * obvious without needing to memorize the iconography.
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
  return (
    <Pressable
      onPress={() => {
        haptic.light();
        onPress();
      }}
      android_ripple={null}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      className={cn(
        'flex-1 border-2 border-fg dark:border-d-fg items-center justify-center py-4 gap-2 bg-bg dark:bg-d-bg active:bg-fg/10 dark:active:bg-d-fg/10',
        className,
      )}
    >
      <View>
        <Icon size={26} color={colors.fg} strokeWidth={2.5} />
      </View>
      <Label>{label}</Label>
    </Pressable>
  );
}
