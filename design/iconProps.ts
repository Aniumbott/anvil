/**
 * Anvil's standard Lucide icon props.
 *
 * Lucide defaults to round line caps/joins, which directly contradicts our
 * 2px hard-edged borders everywhere else. Spreading these props on every
 * <LucideIcon /> usage (or via the <Icon /> wrapper) keeps icons brutalist.
 */
export const brutalistIconProps = {
  strokeWidth: 2.5,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
} as const;

export const brutalistIconPropsBold = {
  strokeWidth: 3,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
} as const;
