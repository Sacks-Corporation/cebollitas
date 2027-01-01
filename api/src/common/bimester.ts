/** From this year on the monthly event is bimonthly and organized by a pair. */
export const FIRST_BIMONTHLY_YEAR = 2027;

/**
 * Months covered by the monthly event period that contains `month` (1-12):
 * just that month before 2027; [1,2], [3,4]... from 2027 on.
 */
export function periodMonths(year: number, month: number): number[] {
  if (year < FIRST_BIMONTHLY_YEAR) return [month];
  const first = month % 2 === 0 ? month - 1 : month;
  return [first, first + 1];
}

/** First month of each period of `year`: 12 before 2027, 6 from then on. */
export function periodStartMonths(year: number): number[] {
  return Array.from({ length: 12 }, (_, i) => i + 1).filter((month) => periodMonths(year, month)[0] === month);
}
