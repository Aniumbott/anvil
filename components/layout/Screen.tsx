import React from 'react';
import { ScrollView, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

type ScreenProps = ViewProps & {
  className?: string;
  scroll?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  /** Override the responsive max-width ramp on wide screens. */
  maxWidth?: 'compact' | 'wide' | 'full';
};

/**
 * Brutalist screen container. Wraps children in SafeAreaView + optional ScrollView.
 *
 * Responsive ramp (default 'wide'):
 *   < 768 px  : full width (mobile)
 *   ≥ 768 px  : max-w-2xl (~672 px) — tablet portrait
 *   ≥ 1024 px : max-w-4xl (~896 px) — desktop
 *   ≥ 1280 px : max-w-5xl (~1024 px) — large desktop
 *
 * Pass `maxWidth="compact"` for narrow forms (preserve old ~512 px column).
 * Pass `maxWidth="full"` to opt out entirely.
 */
export function Screen({
  children,
  className,
  scroll = true,
  edges = ['top', 'left', 'right'],
  maxWidth = 'wide',
  ...rest
}: ScreenProps) {
  const Container = scroll ? ScrollView : View;
  const maxWidthClass =
    maxWidth === 'full'
      ? ''
      : maxWidth === 'compact'
        ? 'md:max-w-lg md:mx-auto md:w-full'
        : 'md:max-w-2xl md:mx-auto md:w-full lg:max-w-4xl xl:max-w-5xl';

  return (
    <SafeAreaView
      edges={edges}
      className="flex-1 bg-bg dark:bg-d-bg"
    >
      <Container
        className={cn('flex-1', maxWidthClass, className)}
        contentContainerClassName={scroll ? 'pb-24' : undefined}
        {...rest}
      >
        {children}
      </Container>
    </SafeAreaView>
  );
}
