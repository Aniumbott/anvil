import React from 'react';
import { Pressable, View, type PressableProps } from 'react-native';
import { Label, NumMono } from './Text';
import { haptic } from '@/lib/haptics';

export type ListItemProps = Omit<PressableProps, 'children'> & {
  /** Optional 2-digit index for numbered lists (e.g. '01', '02'). */
  index?: string;
  /** Primary label (rendered as UPPERCASE Label). */
  title: string;
  /** Optional badge slot (typically a <Badge> component). */
  badge?: React.ReactNode;
  /** Right-aligned primary numeric column (e.g. '4 × 6'). */
  meta?: string;
  /** Right-aligned secondary numeric column (e.g. '90 kg'). */
  metaSecondary?: string;
  /** Hide bottom hairline rule (for last items in a list). */
  noRule?: boolean;
  className?: string;
};

/**
 * Brutalist list item. Used on Train (today's exercises), Plan (programs),
 * History (sessions), and anywhere we need a numbered, dense, mono-column row.
 *
 * Layout: [ idx ] [ title ────────────────────── ] [ badge ] [ meta ] [ metaSecondary ]
 */
export function ListItem({
  index,
  title,
  badge,
  meta,
  metaSecondary,
  noRule,
  onPress,
  className,
}: ListItemProps) {
  const handlePress: PressableProps['onPress'] = (e) => {
    if (onPress) haptic.light();
    onPress?.(e);
  };

  return (
    <View className={className}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${title}${meta ? ', ' + meta : ''}${metaSecondary ? ', ' + metaSecondary : ''}`}
        onPress={handlePress}
        disabled={!onPress}
        android_ripple={{ color: 'transparent' }}
        className="flex-row items-center py-3.5 active:bg-surface-2 dark:active:bg-d-surface-2"
      >
        {index ? (
          <NumMono className="text-muted-fg dark:text-d-muted-fg w-8">{index}</NumMono>
        ) : null}
        <View className="flex-1">
          <Label>{title}</Label>
        </View>
        {badge ? <View className="mr-2">{badge}</View> : null}
        {meta ? <NumMono>{meta}</NumMono> : null}
        {metaSecondary ? (
          <NumMono className="ml-3 text-muted-fg dark:text-d-muted-fg min-w-[64px] text-right">
            {metaSecondary}
          </NumMono>
        ) : null}
      </Pressable>
      {!noRule ? (
        <View className="h-px bg-fg/30 dark:bg-d-fg/30" />
      ) : null}
    </View>
  );
}
