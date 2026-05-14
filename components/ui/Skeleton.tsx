import React, { useEffect, useRef } from 'react';
import { Animated, View, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

export type SkeletonProps = ViewProps & {
  /** Width in dp. Defaults to `100%`. */
  w?: number | string;
  /** Height in dp. */
  h?: number;
  className?: string;
  /** Disable the pulse animation (e.g. when the user prefers reduced motion). */
  noPulse?: boolean;
};

/**
 * Brutalist skeleton loader. Hard-edged block, no shimmer — just a slow opacity
 * pulse between 0.4 and 0.8. Multiple skeletons composed together give a
 * placeholder shape (e.g. list-row skeleton = idx block + title block + meta block).
 */
export function Skeleton({ w = '100%', h = 16, noPulse, className, style, ...rest }: SkeletonProps) {
  const pulse = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (noPulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.8, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, noPulse]);

  return (
    <Animated.View
      className={cn('bg-surface-2 dark:bg-d-surface-2', className)}
      style={[{ width: w as number, height: h, opacity: noPulse ? 0.6 : pulse }, style]}
      {...rest}
    />
  );
}

/** Convenience: a single list-item-row skeleton with three columns. */
export function ListItemSkeleton() {
  return (
    <View className="flex-row items-center py-3.5">
      <Skeleton w={20} h={12} className="mr-3" />
      <Skeleton w={120} h={14} className="flex-1 mr-3 max-w-[180px]" />
      <Skeleton w={56} h={14} className="mr-3" />
      <Skeleton w={56} h={14} />
    </View>
  );
}
