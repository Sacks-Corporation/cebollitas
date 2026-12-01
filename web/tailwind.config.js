import defaultTheme from 'tailwindcss/defaultTheme'
import plugin from 'tailwindcss/plugin'

import { palette, paletteCssVariables } from './src/theme/palette.js'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Legacy keys, remapped to the new palette (issue #14).
        // Deprecated: migrate to the semantic keys below while redesigning each page.
        argentina: {
          celeste: palette.primary[400],
          celesteDark: palette.primary[500],
          white: '#FFFFFF',
          gold: palette.podium.gold.DEFAULT,
          navy: palette.text,
          navyDeep: palette.primary[900],
          black: '#000000',
        },
        app: {
          bg: palette.bg,
          surface: palette.surface,
          'surface-muted': palette.surfaceMuted,
          border: palette.border,
          'border-strong': palette.borderStrong,
        },
        ink: {
          DEFAULT: palette.text,
          secondary: palette.textSecondary,
          muted: palette.textMuted,
          disabled: palette.textDisabled,
        },
        primary: palette.primary,
        event: palette.event,
        avatar: palette.avatar,
        success: palette.success,
        warning: palette.warning,
        error: palette.error,
        podium: palette.podium,
      },
      fontFamily: {
        sans: ['"DM Sans"', ...defaultTheme.fontFamily.sans],
        display: ['Outfit', '"DM Sans"', ...defaultTheme.fontFamily.sans],
      },
      keyframes: {
        'toast-in': {
          from: { opacity: '0', transform: 'translateX(1rem)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'progress-slide': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        pop: {
          from: { opacity: '0', transform: 'translateY(-6px) scale(.97)' },
          to: { opacity: '1', transform: 'none' },
        },
        'modal-in': {
          from: { opacity: '0', transform: 'translateY(16px) scale(.96)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'toast-in': 'toast-in 0.2s ease-out',
        'progress-slide': 'progress-slide 1.1s ease-in-out infinite',
        'progress-fade-in': 'fade-in 100ms linear 150ms both',
        'fade-in': 'fade-in .4s both',
        pop: 'pop .7s cubic-bezier(.3,1.4,.5,1) .15s both',
        'modal-in': 'modal-in .6s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': paletteCssVariables() })
    }),
  ],
}
