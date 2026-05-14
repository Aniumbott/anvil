/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './features/**/*.{js,jsx,ts,tsx}',
    './design/**/*.{js,jsx,ts,tsx}',
  ],
  // NativeWind 4: 'class' lets us drive the scheme imperatively via
  // nativewind.colorScheme.set('light' | 'dark'). 'media' (the default)
  // would lock us to the system preference and throws when set() is called.
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // ─── Light (Paper · default) ─────────────────────────────────
        bg: '#F1EFE6',         // cream paper
        surface: '#FBF9F1',    // card on cream
        'surface-2': '#E3DFD0',
        fg: '#0A0A0A',         // ink black
        'muted-fg': '#6B6863', // pencil grey
        accent: '#B23A1F',     // deep brick — STATUS-ONLY (PR/meter/warning)
        'accent-fg': '#F1EFE6',
        success: '#15803D',
        warning: '#B45309',
        destructive: '#991B1B',
        border: '#0A0A0A',

        // ─── Dark (Inverted Paper) ───────────────────────────────────
        'd-bg': '#0A0A0A',
        'd-surface': '#161616',
        'd-surface-2': '#1F1F1F',
        'd-fg': '#F1EFE6',     // cream ink (warmer than pure white)
        'd-muted-fg': '#8A8580',
        'd-accent': '#D67250',
        'd-accent-fg': '#0A0A0A',
        'd-success': '#65A30D',
        'd-warning': '#D97706',
        'd-destructive': '#DC2626',
        'd-border': '#F1EFE6',
      },
      fontFamily: {
        display: ['ArchivoBlack_400Regular'],
        sans: ['SpaceGrotesk_400Regular'],
        'sans-medium': ['SpaceGrotesk_500Medium'],
        'sans-bold': ['SpaceGrotesk_700Bold'],
        mono: ['JetBrainsMono_400Regular'],
        'mono-medium': ['JetBrainsMono_500Medium'],
        'mono-bold': ['JetBrainsMono_700Bold'],
      },
      fontSize: {
        'display-xl': ['64px', { lineHeight: '58px', letterSpacing: '-2.5px' }],
        'display-l': ['48px', { lineHeight: '44px', letterSpacing: '-1.5px' }],
        'heading-1': ['28px', { lineHeight: '30px', letterSpacing: '-0.5px' }],
        'heading-2': ['20px', { lineHeight: '24px', letterSpacing: '-0.2px' }],
        body: ['16px', { lineHeight: '24px' }],
        'body-sm': ['14px', { lineHeight: '20px' }],
        label: ['12px', { lineHeight: '16px', letterSpacing: '1.8px' }],
        caption: ['11px', { lineHeight: '14px', letterSpacing: '2px' }],
        'num-xl': ['92px', { lineHeight: '78px', letterSpacing: '-5px' }],
        'num-l': ['56px', { lineHeight: '50px', letterSpacing: '-2px' }],
        'num-mono': ['14px', { lineHeight: '18px' }],
      },
      borderRadius: {
        none: '0px',
        DEFAULT: '0px',
        sm: '0px',
        md: '0px',
        lg: '0px',
        full: '999px', // only for explicit pill use
      },
      borderWidth: {
        DEFAULT: '2px',
        0: '0px',
        1: '1px',
        2: '2px',
        4: '4px',
      },
    },
  },
  plugins: [],
};
