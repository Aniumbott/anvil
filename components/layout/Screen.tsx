import React from 'react';
import { ScrollView, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

type ScreenProps = ViewProps & {
  className?: string;
  scroll?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
};

/**
 * Brutalist screen container. Wraps children in SafeAreaView + optional ScrollView.
 * Applies the cream background by default.
 */
export function Screen({
  children,
  className,
  scroll = true,
  edges = ['top', 'left', 'right'],
  ...rest
}: ScreenProps) {
  const Container = scroll ? ScrollView : View;
  return (
    <SafeAreaView
      edges={edges}
      className="flex-1 bg-bg dark:bg-d-bg"
    >
      <Container
        className={cn('flex-1', className)}
        contentContainerClassName={scroll ? 'pb-24' : undefined}
        {...rest}
      >
        {children}
      </Container>
    </SafeAreaView>
  );
}
