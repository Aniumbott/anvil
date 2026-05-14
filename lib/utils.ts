import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * className helper.
 * - clsx: filters falsy values and joins conditionally
 * - twMerge: deduplicates Tailwind classes — when two classes target the same property
 *   (e.g. `text-fg` + `text-bg`), the LATER one wins. This fixes the "invisible button text"
 *   class-collision bug where Label's base color was clobbering Button's override.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
