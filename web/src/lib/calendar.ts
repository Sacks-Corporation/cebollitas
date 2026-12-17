// Date math on ISO 'YYYY-MM-DD' strings. Dates are built from local y/m/d parts
// (via Date.UTC so DST never shifts the day); `new Date(iso)` is never used.

export type YearMonth = { year: number; month: number }

const pad = (n: number, size = 2) => String(n).padStart(size, '0')

export function toIso(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`
}

export function parseIso(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) {
    return null
  }
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** 0 = Monday ... 6 = Sunday. */
export function weekdayIndex(iso: string): number {
  const p = parseIso(iso)!
  return (new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() + 6) % 7
}

export function addDays(iso: string, days: number): string {
  const p = parseIso(iso)!
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days))
  return toIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
}

/** Moves by whole months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const p = parseIso(iso)!
  const index = p.year * 12 + (p.month - 1) + months
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  return toIso(year, month, Math.min(p.day, daysInMonth(year, month)))
}

export function addYears(iso: string, years: number): string {
  return addMonths(iso, years * 12)
}

export function clampIso(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min
  if (max && iso > max) return max
  return iso
}

export function isOutOfRange(iso: string, min?: string, max?: string): boolean {
  return Boolean((min && iso < min) || (max && iso > max))
}

/** True when no day of the month falls inside [min, max]. */
export function isMonthOutOfRange(year: number, month: number, min?: string, max?: string): boolean {
  const first = toIso(year, month, 1)
  const last = toIso(year, month, daysInMonth(year, month))
  return Boolean((max && first > max) || (min && last < min))
}

export function isYearOutOfRange(year: number, min?: string, max?: string): boolean {
  return Boolean((max && toIso(year, 1, 1) > max) || (min && toIso(year, 12, 31) < min))
}

/** Today in the user's local timezone. */
export function todayIso(): string {
  const now = new Date()
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

/** Always 6 rows x 7 columns (Monday first); days outside the month are null. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const lead = weekdayIndex(toIso(year, month, 1))
  const total = daysInMonth(year, month)
  const cells: (string | null)[] = []
  for (let i = 0; i < 42; i += 1) {
    const day = i - lead + 1
    cells.push(day >= 1 && day <= total ? toIso(year, month, day) : null)
  }
  return Array.from({ length: 6 }, (_, row) => cells.slice(row * 7, row * 7 + 7))
}

/** 'YYYY-MM-DD' -> 'DD/MM/YYYY'. */
export function formatDisplay(iso: string): string {
  const p = parseIso(iso)
  return p ? `${pad(p.day)}/${pad(p.month)}/${pad(p.year, 4)}` : ''
}
