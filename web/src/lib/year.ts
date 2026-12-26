/** Oldest selectable year. */
export const FIRST_YEAR = 2025

/** UTC year, to match the API's notion of "current year". */
export function currentYear(): number {
  return new Date().getUTCFullYear()
}

/** Selectable years, newest first. */
export function availableYears(current: number): number[] {
  const newest = Math.max(current, FIRST_YEAR)
  return Array.from({ length: newest - FIRST_YEAR + 1 }, (_, index) => newest - index)
}

/** Records dated in a previous year are read-only (the API rejects changing them). */
export function isPastRecord(isoDate: string): boolean {
  // Plain string slicing: `new Date(iso)` would shift the day with the timezone.
  return Number(isoDate.slice(0, 4)) < currentYear()
}
