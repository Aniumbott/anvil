/**
 * Anvil design tokens — single TS source of truth.
 *
 * Visual direction: BRUTALIST PAPER · MONOCHROME INK
 * - 90% of the UI is just paper + ink (cream/black in light, black/cream in dark)
 * - Primary CTA is the inverted page: ink bg + paper text
 * - The accent color appears ONLY in narrow status moments (PR badge, RPE meter,
 *   deload warning, live indicator). Never as a button background.
 * - Hard 2px borders define every surface. Radius is 0 everywhere except round pills.
 *
 * Mirrors `design-system/anvil/MASTER.md`. Tailwind config mirrors these in tailwind.config.js.
 */

export const palette = {
  light: {
    // Paper canvas
    bg: '#F1EFE6',        // cream paper
    surface: '#FBF9F1',   // slightly lighter, for cards on cream
    surface2: '#E3DFD0',  // darker cream for muted/divider washes

    // Ink
    fg: '#0A0A0A',        // ink black
    mutedFg: '#6B6863',   // pencil grey (warm)

    // Accent — used ONLY for status badges, meters, live dot. Never CTAs.
    accent: '#B23A1F',    // deep brick (industrial, restrained)
    accentFg: '#F1EFE6',

    // Semantic (also rare — restrained tones)
    success: '#15803D',
    warning: '#B45309',
    destructive: '#991B1B',

    border: '#0A0A0A',    // hard ink borders
  },
  dark: {
    // Inverted paper — same idea, ink and paper swap
    bg: '#0A0A0A',        // ink black canvas
    surface: '#161616',
    surface2: '#1F1F1F',

    fg: '#F1EFE6',        // cream ink (warmer than pure white, fits paper aesthetic)
    mutedFg: '#8A8580',

    accent: '#D67250',    // lighter brick (visibility on black)
    accentFg: '#0A0A0A',

    success: '#65A30D',
    warning: '#D97706',
    destructive: '#DC2626',

    border: '#F1EFE6',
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

export const durations = {
  // Brutalist motion: minimal, instant, no fades. Page transitions are 'none'
  // at the Expo Router level — no duration to set. Modals (BottomSheet) keep
  // a fast slide. Number ticks use a linear timing rather than a spring so
  // they feel like a typewriter, not a bounce.
  pressFeedback: 80,
  sheetIn: 120,
  sheetOut: 80,
  numberTick: 100,
  pageTransition: 0,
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
