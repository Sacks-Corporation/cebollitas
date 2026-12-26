/**
 * Design-system palette (issue #14) and its dark counterpart (issue #24).
 * Single source of truth for:
 * - Tailwind color keys (see tailwind.config.js). Every key resolves to a CSS variable
 *   (`rgb(var(--c-<key>) / <alpha-value>)`), so utilities and opacity modifiers follow the theme.
 * - the CSS variables emitted on :root (light) and .dark (dark): `--c-*` RGB channels plus the
 *   named hex variables of the issue (--bg, --text, --primary-400, --monthly-card, ...).
 *
 * `palette` is the light theme, `darkPalette` the dark one; both have exactly the same shape.
 * Plain ESM (not TS) so tailwind.config.js can import it directly.
 */

export const palette = {
  // Base
  bg: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF3F9',
  border: '#E8EEF5',
  borderStrong: '#D6E2EF',
  borderSoft: '#E6EDF5',
  hover: '#F5F8FC',
  chip: '#F0F4F9',
  field: '#D6E0EB',
  pill: '#E1E9F3',
  borderHover: '#A9C8E8',

  // Text
  text: '#22324A',
  textSecondary: '#4A5A70',
  textMuted: '#6B7A90',
  textDisabled: '#7A889C',
  textLabel: '#5A6A80',
  textHover: '#33476A',

  // Primary (celeste)
  primary: {
    50: '#EEF4FB',
    100: '#DCEBFA',
    200: '#BFD9F2',
    300: '#AFCFEE',
    400: '#7FAEDC',
    500: '#4E86BD',
    700: '#2F5F8F',
    900: '#1F3550',
  },

  // Event types (background / ink)
  event: {
    regular: { bg: '#DCEBFA', ink: '#2F5F8F' },
    extended: { bg: '#FFEFCF', ink: '#8A5A00' },
    monthly: {
      bg: '#E8E0FA',
      ink: '#5B3FA0',
      card: '#F8F5FE',
      border: '#E7DEFA',
      // Violet controls of the monthly-event screens (rank button, score pills, panels).
      btn: '#D9CCF5',
      'btn-hover': '#CDBDF0',
      'btn-ink': '#3F2A7A',
      soft: '#EFE8FC',
      deep: '#4A3290',
      line: '#C9B6F0',
      accent: '#A88BDE',
      panel: '#FBF9FF',
      tint: '#F3EEFC',
    },
    trip: { bg: '#D9F2E4', ink: '#2E7552', card: '#F4FBF7', border: '#D5EFE0' },
  },

  // Avatars (rotated)
  avatar: {
    1: { bg: '#DCEBFA', ink: '#2F5F8F' },
    2: { bg: '#FFEFCF', ink: '#8A5A00' },
    3: { bg: '#E8E0FA', ink: '#5B3FA0' },
    4: { bg: '#D9F2E4', ink: '#2E7552' },
    5: { bg: '#FBDDE8', ink: '#9A3462' },
    6: { bg: '#FCE4D6', ink: '#9A4A22' },
  },

  // States
  success: { DEFAULT: '#2E7552', bg: '#D9F2E4', ink: '#245E43' },
  warning: { DEFAULT: '#8A5A00', bg: '#FFEFCF', ink: '#7A4F00' },
  error: { DEFAULT: '#C2566B', bg: '#FBDDE8', ink: '#8E2F57', border: '#E58A9B', solid: '#C2566B', 'solid-hover': '#A9475A' },

  // Cebollitas match team panels (winner / draw)
  panel: { win: { bg: '#EEF9F2', border: '#CDEBD9' }, draw: { bg: '#FFF8EA', border: '#FBEBC8' } },

  // Cebollitas pitch: team chips and the figura star
  pitch: { team1: { bg: '#BFD9F2', ink: '#1F3550' }, team2: { bg: '#D9CCF5', ink: '#3F2A7A' }, star: '#C98A12' },

  // Highlighted stat (average score card) and header year stepper
  highlight: { bg: '#FFF4DB', ink: '#6B4600', border: '#FBE6B8' },

  // Podium
  podium: {
    gold: { DEFAULT: '#F2B24A', bg: '#FFE7B0', ink: '#8A5A00' },
    silver: { DEFAULT: '#AFC3DB', bg: '#DDE5F0', ink: '#3E5677' },
    bronze: { DEFAULT: '#E59C74', bg: '#F8D9C4', ink: '#9A4A22' },
  },
}

/** Dark theme (issue #24). Same shape as `palette`. */
export const darkPalette = {
  // Base
  bg: '#0F1724',
  surface: '#172234',
  surfaceMuted: '#1C293D',
  border: '#26344A',
  borderStrong: '#2A3950',
  borderSoft: '#223146',
  hover: '#1B273A',
  chip: '#1C293D',
  field: '#304159',
  pill: '#2A3950',
  borderHover: '#3F6590',

  // Text
  text: '#E8EEF6',
  textSecondary: '#B4C1D3',
  textMuted: '#93A2B7',
  textDisabled: '#8291A7',
  textLabel: '#A3B1C4',
  textHover: '#FFFFFF',

  // Primary (celeste). 200/300 are the filled button and its hover; 500 is links/actions, 700 tinted ink.
  primary: {
    50: '#1A2A40',
    100: '#1C2B42',
    200: '#9CC3E8',
    300: '#B5D3F0',
    400: '#7FAEDC',
    500: '#8DB8E3',
    700: '#A9CCF0',
    900: '#0F1724',
  },

  // Event types (background / ink)
  event: {
    regular: { bg: '#213650', ink: '#A9CCF0' },
    extended: { bg: '#3A2E14', ink: '#F2C46B' },
    monthly: {
      bg: '#2C2550',
      ink: '#C3B0F2',
      card: '#1C1A30',
      border: '#342C58',
      btn: '#3B3168',
      'btn-hover': '#463A7A',
      'btn-ink': '#DCD0FA',
      soft: '#262040',
      deep: '#D3C4F7',
      line: '#5C4C96',
      accent: '#A88BDE',
      panel: '#1A1830',
      tint: '#221D3A',
    },
    trip: { bg: '#173A2B', ink: '#8FD9B2', card: '#15241F', border: '#1F3F31' },
  },

  // Avatars (rotated)
  avatar: {
    1: { bg: '#213650', ink: '#A9CCF0' },
    2: { bg: '#3A2E14', ink: '#F2C46B' },
    3: { bg: '#2C2550', ink: '#C3B0F2' },
    4: { bg: '#173A2B', ink: '#8FD9B2' },
    5: { bg: '#3D1E2B', ink: '#F2A6C4' },
    6: { bg: '#3B2418', ink: '#F0B48F' },
  },

  // States
  success: { DEFAULT: '#A7E3C3', bg: '#173A2B', ink: '#A7E3C3' },
  warning: { DEFAULT: '#F5CD7A', bg: '#3A2E14', ink: '#F5CD7A' },
  error: { DEFAULT: '#F08DA0', bg: '#3D1E2B', ink: '#F2A6C4', border: '#E58A9B', solid: '#C2566B', 'solid-hover': '#A9475A' },

  // Cebollitas match team panels (winner / draw)
  panel: { win: { bg: '#16281F', border: '#1F4232' }, draw: { bg: '#251F12', border: '#3A2F16' } },

  // Cebollitas pitch: team chips and the figura star
  pitch: { team1: { bg: '#9CC3E8', ink: '#0F1724' }, team2: { bg: '#3B3168', ink: '#DCD0FA' }, star: '#E8B04A' },

  // Highlighted stat (average score card)
  highlight: { bg: '#2F2614', ink: '#F5CD7A', border: '#4A3B18' },

  // Podium
  podium: {
    gold: { DEFAULT: '#F2B24A', bg: '#3E3013', ink: '#F2C46B' },
    silver: { DEFAULT: '#AFC3DB', bg: '#2A3850', ink: '#C3D2E6' },
    bronze: { DEFAULT: '#E59C74', bg: '#3E281B', ink: '#F0B48F' },
  },
}

/**
 * Non-color-channel theme values, emitted as CSS variables on :root / .dark.
 * Shadows are `rgb(var(--shadow-rgb) / calc(<alpha> * var(--shadow-k)))`: black and ~3.5x stronger in dark.
 */
export const lightVars = {
  '--shadow-rgb': '60 90 130',
  '--shadow-k': '1',
  '--shadow-k-lg': '1',
  '--overlay': 'rgba(34, 50, 74, 0.32)',
  '--scrim': 'rgba(34, 50, 74, 0.7)',
  '--lightbox': 'rgba(20, 30, 46, 0.88)',
}

export const darkVars = {
  '--shadow-rgb': '0 0 0',
  '--shadow-k': '3.5',
  '--shadow-k-lg': '2.15',
  '--overlay': 'rgba(4, 8, 16, 0.6)',
  '--scrim': 'rgba(23, 34, 52, 0.88)',
  '--lightbox': 'rgba(8, 13, 22, 0.92)',
}

const kebab = (key) => key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const pathName = (path) => path.filter((part) => part !== 'DEFAULT').map(kebab).join('-')

/** Walks a palette (light or dark) and calls `fn(path, hex)` for every color leaf. */
function walk(node, fn, path = []) {
  if (typeof node === 'string') return fn(path, node)
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, walk(value, fn, [...path, key])]))
}

function hexToChannels(hex) {
  const value = hex.replace('#', '')
  const n = Number.parseInt(value.length === 3 ? value.replace(/./g, '$&$&') : value, 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Same shape as the palette, every leaf being `rgb(var(--c-<key>) / <alpha-value>)` for Tailwind. */
export function themeColors(p = palette) {
  return walk(p, (path) => `rgb(var(--c-${pathName(path)}) / <alpha-value>)`)
}

/** `--c-*` RGB-channel variables (consumed by Tailwind) plus the theme's extra variables. */
export function themeChannelVariables(p = palette, extra = lightVars) {
  const vars = { ...extra }
  walk(p, (path, hex) => {
    vars[`--c-${pathName(path)}`] = hexToChannels(hex)
  })
  return vars
}

/** CSS variables with the exact names used in the issue's :root block. */
export function paletteCssVariables(p = palette) {
  const vars = {
    '--bg': p.bg,
    '--surface': p.surface,
    '--surface-muted': p.surfaceMuted,
    '--border': p.border,
    '--border-strong': p.borderStrong,
    '--field-border': p.field,
    '--pill-border': p.pill,
    '--border-hover': p.borderHover,
    '--text': p.text,
    '--text-secondary': p.textSecondary,
    '--text-muted': p.textMuted,
    '--text-disabled': p.textDisabled,
  }
  for (const [shade, value] of Object.entries(p.primary)) vars[`--primary-${shade}`] = value
  for (const [type, colors] of Object.entries(p.event)) {
    for (const [key, value] of Object.entries(colors)) vars[`--${type}-${key}`] = value
  }
  for (const [index, colors] of Object.entries(p.avatar)) {
    vars[`--av-${index}-bg`] = colors.bg
    vars[`--av-${index}-ink`] = colors.ink
  }
  for (const state of ['success', 'warning', 'error']) {
    vars[`--${state}`] = p[state].DEFAULT
    vars[`--${state}-bg`] = p[state].bg
    if (p[state].border) vars[`--${state}-border`] = p[state].border
  }
  for (const [medal, colors] of Object.entries(p.podium)) {
    vars[`--${medal}`] = colors.DEFAULT
    vars[`--${medal}-bg`] = colors.bg
    vars[`--${medal}-ink`] = colors.ink
  }
  return vars
}
