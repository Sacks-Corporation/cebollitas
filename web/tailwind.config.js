import defaultTheme from 'tailwindcss/defaultTheme'
import plugin from 'tailwindcss/plugin'

import {
  darkPalette,
  darkVars,
  lightVars,
  palette,
  paletteCssVariables,
  themeChannelVariables,
  themeColors,
} from './src/theme/palette.js'

// Every color resolves to a CSS variable defined for :root and .dark (see the plugin below).
const c = themeColors(palette)

// Shadow built from the theme's shadow color and strength (see lightVars / darkVars in the palette).
const shade = (offset, alpha, k = '--shadow-k') => `${offset} rgb(var(--shadow-rgb) / calc(${alpha} * var(${k})))`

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
          celeste: c.primary[400],
          celesteDark: c.primary[500],
          white: '#FFFFFF',
          gold: c.podium.gold.DEFAULT,
          navy: c.text,
          navyDeep: c.primary[900],
          black: '#000000',
        },
        app: {
          bg: c.bg,
          surface: c.surface,
          'surface-muted': c.surfaceMuted,
          border: c.border,
          'border-strong': c.borderStrong,
          'border-soft': c.borderSoft,
          hover: c.hover,
          chip: c.chip,
          field: c.field,
          pill: c.pill,
          'border-hover': c.borderHover,
        },
        ink: {
          DEFAULT: c.text,
          secondary: c.textSecondary,
          muted: c.textMuted,
          disabled: c.textDisabled,
          label: c.textLabel,
          hover: c.textHover,
        },
        primary: c.primary,
        event: c.event,
        avatar: c.avatar,
        success: c.success,
        warning: c.warning,
        error: c.error,
        highlight: c.highlight,
        pitch: c.pitch,
        panel: c.panel,
        podium: c.podium,
      },
      boxShadow: {
        // Theme-aware shadows (issue #24). Light values are the original blue-tinted ones.
        xs: shade('0 2px 8px', '.05'),
        nav: shade('0 2px 10px', '.12'),
        chip: shade('0 4px 12px', '.12'),
        'card-sm': shade('0 6px 20px', '.06'),
        'card-md': shade('0 8px 24px', '.06'),
        card: shade('0 10px 30px', '.06'),
        header: shade('0 10px 30px', '.08'),
        hover: shade('0 16px 34px', '.12'),
        lift: shade('0 18px 38px', '.14'),
        pop: shade('0 18px 40px', '.16'),
        'pop-lg': shade('0 18px 40px', '.18'),
        modal: shade('0 30px 70px', '.14'),
        'modal-lg': shade('0 30px 80px', '.28', '--shadow-k-lg'),
      },
      fontFamily: {
        sans: ['"DM Sans"', ...defaultTheme.fontFamily.sans],
        display: ['Outfit', '"DM Sans"', ...defaultTheme.fontFamily.sans],
      },
      keyframes: {
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(16px) scale(.95)' },
          to: { opacity: '1', transform: 'none' },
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
        'chip-pop': {
          from: { opacity: '0', transform: 'scale(.4)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-up': {
          from: { opacity: '0', translate: '0 14px' },
          to: { opacity: '1', translate: '0 0' },
        },
        'grow-x': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        'dropdown-pop': {
          from: { opacity: '0', transform: 'translateY(-6px) scale(.97)' },
          to: { opacity: '1', transform: 'none' },
        },
        'modal-in': {
          from: { opacity: '0', transform: 'translateY(16px) scale(.96)' },
          to: { opacity: '1', transform: 'none' },
        },
        'modal-out': {
          from: { opacity: '1', transform: 'none' },
          to: { opacity: '0', transform: 'translateY(10px) scale(.97)' },
        },
        'fade-out': {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        'cal-next': {
          from: { opacity: '0', transform: 'translateX(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'cal-prev': {
          from: { opacity: '0', transform: 'translateX(-14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'year-next': {
          from: { opacity: '0', transform: 'translateX(70%)' },
          to: { opacity: '1', transform: 'none' },
        },
        'year-prev': {
          from: { opacity: '0', transform: 'translateX(-70%)' },
          to: { opacity: '1', transform: 'none' },
        },
        // Two identical keyframes: alternating them replays the shake without remounting the input.
        'shake-a': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
        'shake-b': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
      },
      animation: {
        'toast-in': 'toast-in .35s cubic-bezier(.3,1.3,.5,1) both',
        'progress-slide': 'progress-slide 1.1s ease-in-out infinite',
        'progress-fade-in': 'fade-in 100ms linear 150ms both',
        'fade-in': 'fade-in .4s both',
        pop: 'pop .7s cubic-bezier(.3,1.4,.5,1) .15s both',
        'fade-up': 'fade-up .5s cubic-bezier(.2,.8,.2,1) both',
        'fade-up-lg': 'fade-up .6s cubic-bezier(.2,.8,.2,1) both',
        'grow-x': 'grow-x .9s cubic-bezier(.2,.8,.2,1) both',
        'grow-x-lg': 'grow-x 1s cubic-bezier(.2,.8,.2,1) both',
        'dropdown-pop': 'dropdown-pop .22s cubic-bezier(.2,.8,.2,1) both',
        'modal-in': 'modal-in .6s cubic-bezier(.2,.8,.2,1) both',
        'fade-in-sm': 'fade-in .2s ease both',
        'fade-in-md': 'fade-in .25s ease both',
        'fade-out-md': 'fade-out .22s ease both',
        'fade-up-sm': 'fade-up .3s cubic-bezier(.2,.8,.2,1) both',
        'fade-up-xl': 'fade-up .55s cubic-bezier(.2,.8,.2,1) both',
        'chip-pop': 'chip-pop .4s cubic-bezier(.3,1.4,.5,1) both',
        'fade-up-row': 'fade-up .45s cubic-bezier(.2,.8,.2,1) both',
        'lightbox-in': 'modal-in .35s cubic-bezier(.2,.8,.2,1) both',
        'fade-up-md': 'fade-up .4s cubic-bezier(.2,.8,.2,1) both',
        'modal-card-in': 'modal-in .45s cubic-bezier(.2,.9,.3,1.1) both',
        'modal-detail-in': 'modal-in .4s cubic-bezier(.2,.8,.2,1) both',
        'modal-card-out': 'modal-out .22s cubic-bezier(.2,.8,.2,1) both',
        'cal-next': 'cal-next .25s cubic-bezier(.2,.8,.2,1) both',
        'cal-prev': 'cal-prev .25s cubic-bezier(.2,.8,.2,1) both',
        'year-next': 'year-next .35s cubic-bezier(.2,.8,.2,1) both',
        'year-prev': 'year-prev .35s cubic-bezier(.2,.8,.2,1) both',
        'shake-a': 'shake-a .35s ease',
        'shake-b': 'shake-b .35s ease',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': { ...themeChannelVariables(palette, lightVars), ...paletteCssVariables(palette) },
        '.dark': { ...themeChannelVariables(darkPalette, darkVars), ...paletteCssVariables(darkPalette) },
      })
    }),
  ],
}
