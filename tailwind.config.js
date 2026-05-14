/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './features/**/*.{js,jsx,ts,tsx}',
    './design/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Light (default) — Brutalist Performance, cream paper
        bg: '#F1EFE6',
        surface: '#FFFFFF',
        'surface-2': '#E8E5D7',
        fg: '#09090B',
        'muted-fg': '#57534E',
        accent: '#FF4F1A',
        'accent-fg': '#FFFFFF',
        success: '#16A34A',
        warning: '#EAB308',
        destructive: '#DC2626',
        border: '#09090B',

        // Dark — Kinetic Brutalism, rich black + acid yellow
        'd-bg': '#09090B',
        'd-surface': '#18181B',
        'd-surface-2': '#27272A',
        'd-fg': '#FAFAFA',
        'd-muted-fg': '#A1A1AA',
        'd-accent': '#DFE104',
        'd-accent-fg': '#000000',
        'd-success': '#84CC16',
        'd-warning': '#F59E0B',
        'd-destructive': '#EF4444',
        'd-border': '#3F3F46',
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
        // [size, { lineHeight, letterSpacing }]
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
