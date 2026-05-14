import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Every Anvil color token, in both light and dark variants. Listing them here
 * teaches tailwind-merge that `text-fg` and `text-bg` are mutually-exclusive
 * text-color utilities (likewise for bg-* and border-*), so a child component's
 * className override correctly clobbers its parent's default — fixing the
 * "cream label inside cream button → invisible text" bug.
 *
 * Add new color tokens here when extending tailwind.config.js. Without this,
 * tailwind-merge treats `text-fg` as an arbitrary opaque utility and refuses
 * to dedupe it with `text-bg`.
 */
const COLOR_TOKENS = [
  // Light
  'bg',
  'surface',
  'surface-2',
  'fg',
  'muted-fg',
  'accent',
  'accent-fg',
  'success',
  'warning',
  'destructive',
  'border',
  // Dark
  'd-bg',
  'd-surface',
  'd-surface-2',
  'd-fg',
  'd-muted-fg',
  'd-accent',
  'd-accent-fg',
  'd-success',
  'd-warning',
  'd-destructive',
  'd-border',
];

const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'text-color': [{ text: COLOR_TOKENS }],
      'bg-color': [{ bg: COLOR_TOKENS }],
      'border-color': [{ border: COLOR_TOKENS }],
    },
  },
});

/**
 * className helper.
 * - clsx: filters falsy values and joins conditionally
 * - extendTailwindMerge: dedupes conflicting classes including our custom
 *   color tokens — when two classes target the same property the later one wins.
 */
export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
