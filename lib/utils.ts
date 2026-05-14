/**
 * Tiny className join helper. Filters falsy values.
 * Usage: cn('base', condition && 'maybe', other ?? null)
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}
