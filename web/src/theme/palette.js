/**
 * Design-system palette (issue #14). Single source of truth for:
 * - Tailwind color keys (see tailwind.config.js)
 * - the CSS variables emitted on :root (--bg, --text, --primary-400, ...)
 *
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
  success: { DEFAULT: '#2E7552', bg: '#D9F2E4' },
  warning: { DEFAULT: '#8A5A00', bg: '#FFEFCF' },
  error: { DEFAULT: '#C2566B', bg: '#FBDDE8', border: '#E58A9B' },

  // Podium
  podium: {
    gold: { DEFAULT: '#F2B24A', bg: '#FFE7B0', ink: '#7A4F00' },
    silver: { DEFAULT: '#AFC3DB', bg: '#E6EDF5', ink: '#3E5677' },
    bronze: { DEFAULT: '#E59C74', bg: '#FCE4D6', ink: '#9A4A22' },
  },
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
