import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { cn } from '@/lib/utils';

type AnvilTextProps = RNTextProps & {
  className?: string;
};

/**
 * Brutalist type-scale wrappers.
 *
 * Each wrapper sets font + size only. Default color is the theme foreground
 * (text-fg / dark:text-d-fg), but ANY className the caller passes can override
 * thanks to tailwind-merge in cn() (last-wins for conflicting utilities).
 *
 * This avoids the old class-collision bug where wrappers' baseColor was
 * clobbering Button's intended label color (cream on ink).
 */

const baseColor = 'text-fg dark:text-d-fg';

export const Display = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    accessibilityRole="header"
    className={cn('font-display text-display-l tracking-tighter', baseColor, className)}
    {...rest}
  />
);

export const DisplayXL = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    accessibilityRole="header"
    className={cn('font-display text-display-xl tracking-tighter', baseColor, className)}
    {...rest}
  />
);

export const Heading1 = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    accessibilityRole="header"
    className={cn('font-sans-bold text-heading-1', baseColor, className)}
    {...rest}
  />
);

export const Heading2 = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    accessibilityRole="header"
    className={cn('font-sans-bold text-heading-2', baseColor, className)}
    {...rest}
  />
);

export const Body = ({ className, ...rest }: AnvilTextProps) => (
  <RNText className={cn('font-sans text-body', baseColor, className)} {...rest} />
);

export const BodySm = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn('font-sans text-body-sm text-muted-fg dark:text-d-muted-fg', className)}
    {...rest}
  />
);

/** UPPERCASE label — buttons, badges, eyebrows. */
export const Label = ({ children, className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn('font-sans-bold text-label uppercase', baseColor, className)}
    {...rest}
  >
    {typeof children === 'string' ? children.toUpperCase() : children}
  </RNText>
);

export const Caption = ({ children, className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn(
      'font-sans-medium text-caption uppercase text-muted-fg dark:text-d-muted-fg',
      className,
    )}
    {...rest}
  >
    {typeof children === 'string' ? children.toUpperCase() : children}
  </RNText>
);

/** Big display numerals — Archivo Black, tight tracking. */
export const NumXL = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn('font-display text-num-xl tracking-tighter', baseColor, className)}
    accessibilityRole="text"
    {...rest}
  />
);

export const NumL = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn('font-display text-num-l tracking-tighter', baseColor, className)}
    accessibilityRole="text"
    {...rest}
  />
);

/** Tabular mono — set/rep/weight rows in lists. */
export const NumMono = ({ className, ...rest }: AnvilTextProps) => (
  <RNText
    className={cn('font-mono-medium text-num-mono', baseColor, className)}
    style={[{ fontVariant: ['tabular-nums'] }, (rest as { style?: object }).style]}
    accessibilityRole="text"
    {...rest}
  />
);

export const Text = {
  DisplayXL,
  Display,
  Heading1,
  Heading2,
  Body,
  BodySm,
  Label,
  Caption,
  NumXL,
  NumL,
  NumMono,
} satisfies Record<string, React.FC<AnvilTextProps>>;
