/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "node_modules/flowbite-react/lib/esm/**/*.js",
  ],
  theme: {
    extend: {
      // Pager chevrons pulse on every navigation (click or arrow key).
      keyframes: {
        'nav-pulse': {
          '0%': { transform: 'scale(1)', backgroundColor: 'rgba(107, 114, 128, 0)' },
          '35%': { transform: 'scale(1.25)', backgroundColor: 'rgba(107, 114, 128, 0.25)' },
          '100%': { transform: 'scale(1)', backgroundColor: 'rgba(107, 114, 128, 0)' },
        },
      },
      animation: {
        'nav-pulse': 'nav-pulse 350ms ease-out',
      },
      colors: {
        // Lepista Bioinformatics Lab design system.
        // Tokens mirror lbl-landing-page/src/app/globals.css.
        //
        // Harmonic neutrals built around the violet identity: every neutral
        // carries a slight violet tint, so the light and dark themes share one
        // family. Kept off pure black/white so contrast reads strong but soft.
        //
        // The light canvas is deliberately not the landing page's warm paper:
        // it is a soft cool tone, darker than the surfaces (panels) and lighter
        // than the gray-100 controls, so both stay visible on it.
        canvas: '#f1f0f6',
        'canvas-dark': '#15131a',
        surface: '#fbfbfd',
        'surface-dark': '#211d29',
        ink: '#2b2533',
        // Tailwind's blue-gray scale replaced by the violet-tinted neutrals.
        // Controls use gray-100 in light and gray-700 in dark.
        gray: {
          50: '#f6f5fa',
          100: '#e4e3ed',
          200: '#d8d6e3',
          300: '#c8c5d6',
          400: '#9c98ae',
          500: '#6c6880',
          600: '#4f4b62',
          700: '#38344a',
          800: '#272433',
          900: '#1b1923',
          950: '#100f16',
        },
        //
        // Level 1 — global lab identity (violet, Lepista nuda).
        brand: {
          50: '#f3edf9',
          100: '#e4d4f2',
          200: '#cbade7',
          300: '#ac7dd6',
          400: '#9260c4',
          500: '#7b49a0',
          600: '#663a88',
          700: '#512d6e',
          800: '#3d2154',
          900: '#2a153a',
          950: '#120a19',
        },
        // Level 2 — Bioinformatics product group accent (amber). Kept as a
        // token, but the viewer's own accents (active items, section labels)
        // use the violet brand scale: amber clashed with the neutrals.
        science: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#FEB326',
          500: '#d99b1e',
          600: '#b37f17',
          700: '#8c6311',
          800: '#66470c',
          900: '#402d07',
        },
      },
    },
  },
  plugins: [
    require('flowbite/plugin'),
    require('@tailwindcss/typography'),
  ],
}
