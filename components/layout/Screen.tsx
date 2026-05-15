import React from 'react';
import { ScrollView, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

type ScreenProps = ViewProps & {
  className?: string;
  scroll?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  /** Override the responsive max width on wide screens. Default 'lg' (32rem). */
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | 'none';
};

/**
 * Brutalist screen container. Wraps children in SafeAreaView + optional ScrollView.
 *
 * Responsive: on screens ≥ 768 px (tablet / web desktop) the content is
 * constrained to a phone-portrait-sized column centered horizontally. On
 * mobile (< 768 px) the layout is unchanged.
 *
 * Pass `maxWidth="none"` to opt out (e.g. for analytics dashboards that
 * benefit from wide canvases).
 */
export function Screen({
  children,
  className,
  scroll = true,
  edges = ['top', 'left', 'right'],
  maxWidth = 'lg',
  ...rest
}: ScreenProps) {
  const Container = scroll ? ScrollView : View;
  const maxWidthClass =
    maxWidth === 'none'
      ? ''
      : maxWidth === 'md'
        ? 'md:max-w-md md:mx-auto md:w-full'
        : maxWidth === 'lg'
          ? 'md:max-w-lg md:mx-auto md:w-full'
          : maxWidth === 'xl'
            ? 'md:max-w-xl md:mx-auto md:w-full'
            : 'md:max-w-2xl md:mx-auto md:w-full';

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
