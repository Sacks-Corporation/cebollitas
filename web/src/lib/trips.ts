import { es } from '../i18n/es'
import type { Trip } from '../types'
import { formatLongDate } from './format'

/** "12 de febrero 2026" / "Del 6 de marzo al 8 de marzo 2026"; only a range across years repeats the year in both dates. */
export function formatTripDateRange(trip: Pick<Trip, 'startDate' | 'endDate'>): string {
  const start = trip.startDate.slice(0, 10)
  const end = trip.endDate.slice(0, 10)
  if (start === end) {
    return formatLongDate(start)
  }
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  // formatLongDate always ends with " YYYY" (5 chars).
  const startText = sameYear ? formatLongDate(start).slice(0, -5) : formatLongDate(start)
  return es.tripDateRange.replace('{start}', startText).replace('{end}', formatLongDate(end))
}

export function formatPhotoCount(count: number): string {
  if (count === 0) return es.tripPhotosCountNone
  if (count === 1) return es.tripPhotosCountOne
  return es.tripPhotosCountMany.replace('{count}', String(count))
}
