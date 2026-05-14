import React from 'react';
import { View } from 'react-native';
import { type LucideIcon } from 'lucide-react-native';
import { Icon } from './Icon';
import { Heading2, Body } from './Text';
import { Button } from './Button';
import { cn } from '@/lib/utils';

export type EmptyStateProps = {
  /** Glyph from Lucide — rendered at 48dp with brutalist square caps. */
  icon: LucideIcon;
  title: string;
  body: string;
  /** Primary CTA — string label + handler. */
  action?: { label: string; onPress: () => void };
  className?: string;
};

/**
 * Brutalist empty state — used when a list, screen, or surface has no content yet.
 *
 *     ┌────┐
 *     │ ☷  │   <- 48dp icon inside a 2px-bordered square
 *     └────┘
 *
 *   No programs yet
 *
 *   Pick a template or build one
 *   from scratch on the Plan tab.
 *
 *   [ BROWSE TEMPLATES ▸ ]
 */
export function EmptyState({ icon: iconCmp, title, body, action, className }: EmptyStateProps) {
  return (
    <View className={cn('items-center px-8 py-12', className)}>
      <View className="w-20 h-20 border-2 border-fg dark:border-d-fg items-center justify-center mb-6">
        <Icon icon={iconCmp} size={36} weight="bold" />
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
