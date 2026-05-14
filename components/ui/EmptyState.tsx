import React from 'react';
import { View } from 'react-native';
import { Heading2, Body } from './Text';
import { Button } from './Button';
import { cn } from '@/lib/utils';
import { useColors } from '@/design/theme';

/** Any brutalist SVG icon component. Pass one of the *Brut icons. */
export type BrutIconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

export type EmptyStateProps = {
  /** A hand-drawn brutalist icon component from `icons/BrutalistIcons`. */
  icon: BrutIconComponent;
  title: string;
  body: string;
  /** Primary CTA — string label + handler. */
  action?: { label: string; onPress: () => void };
  className?: string;
};

/**
 * Brutalist empty state.
 *
 *     ┌────┐
 *     │ ☷  │   <- 36dp icon inside an 80dp 2px-bordered square
 *     └────┘
 *
 *   No programs yet
 *
 *   Pick a template or build one
 *   from scratch on the Plan tab.
 *
 *   [ BROWSE TEMPLATES ▸ ]
 */
export function EmptyState({ icon: IconCmp, title, body, action, className }: EmptyStateProps) {
  const colors = useColors();
  return (
    <View className={cn('items-center px-8 py-12', className)}>
      <View className="w-20 h-20 border-2 border-fg dark:border-d-fg items-center justify-center mb-6">
        <IconCmp size={36} color={colors.fg} strokeWidth={2.5} />
      </View>
      <Heading2 className="text-center mb-2">{title}</Heading2>
      <Body className="text-center text-muted-fg dark:text-d-muted-fg max-w-[280px]">
        {body}
      </Body>
      {action ? (
        <View className="mt-6 w-full max-w-[280px]">
          <Button variant="primary" fullWidth onPress={action.onPress}>
            {action.label}
          </Button>
        </View>
      ) : null}
    </View>
  );
}
