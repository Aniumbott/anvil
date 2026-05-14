/**
 * Anvil design tokens — single TS source of truth.
 * Mirrors `design-system/anvil/MASTER.md`. Tailwind config mirrors these in tailwind.config.js.
 */

export const palette = {
  light: {
    bg: '#F1EFE6',
    surface: '#FFFFFF',
    surface2: '#E8E5D7',
    fg: '#09090B',
    mutedFg: '#57534E',
    accent: '#FF4F1A',
    accentFg: '#FFFFFF',
    success: '#16A34A',
    warning: '#EAB308',
    destructive: '#DC2626',
    border: '#09090B',
  },
  dark: {
    bg: '#09090B',
    surface: '#18181B',
    surface2: '#27272A',
    fg: '#FAFAFA',
    mutedFg: '#A1A1AA',
    accent: '#DFE104',
    accentFg: '#000000',
    success: '#84CC16',
    warning: '#F59E0B',
    destructive: '#EF4444',
    border: '#3F3F46',
  },
} as const;

export type ColorRole = keyof typeof palette.light;
export type ThemeName = keyof typeof palette;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 80,
  section: 96,
} as const;

export const radii = {
  none: 0,
  pill: 999,
} as const;

export const borders = {
  hairline: 1,
  standard: 2,
  thick: 4,
} as const;

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  /**
   * Hard offset (mechanical) shadow — no blur. Used to give buttons & cards
   * a "ready to be pressed" affordance. On press, hide shadow and translate
   * the element by the offset to simulate the press.
   */
  press: (themedFg: string) => ({
    shadowColor: themedFg,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  }),
  deep: (themedFg: string) => ({
    shadowColor: themedFg,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  }),
} as const;

export const durations = {
  pressFeedback: 100,
  sheetIn: 200,
  sheetOut: 140,
  numberTick: 180,
  pageTransition: 220,
} as const;

export const fonts = {
  display: 'ArchivoBlack_400Regular',
  sans: 'SpaceGrotesk_400Regular',
  sansMedium: 'SpaceGrotesk_500Medium',
  sansBold: 'SpaceGrotesk_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

/**
 * Type scale (size, lineHeight, letterSpacing in px). Mirrors MASTER.md §3.
 */
export const type = {
  displayXl: { size: 64, lineHeight: 58, letterSpacing: -2.5, family: fonts.display },
  displayL: { size: 48, lineHeight: 44, letterSpacing: -1.5, family: fonts.display },
  heading1: { size: 28, lineHeight: 30, letterSpacing: -0.5, family: fonts.sansBold },
  heading2: { size: 20, lineHeight: 24, letterSpacing: -0.2, family: fonts.sansBold },
  body: { size: 16, lineHeight: 24, letterSpacing: 0, family: fonts.sans },
  bodySm: { size: 14, lineHeight: 20, letterSpacing: 0, family: fonts.sans },
  label: { size: 12, lineHeight: 16, letterSpacing: 1.8, family: fonts.sansBold },
  caption: { size: 11, lineHeight: 14, letterSpacing: 2, family: fonts.sansMedium },
  numXl: { size: 92, lineHeight: 78, letterSpacing: -5, family: fonts.display },
  numL: { size: 56, lineHeight: 50, letterSpacing: -2, family: fonts.display },
  numMono: { size: 14, lineHeight: 18, letterSpacing: 0, family: fonts.monoMedium },
} as const;

export type TypeScale = keyof typeof type;
