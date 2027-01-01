import { es } from '../i18n/es'

const moneyFormatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const averageFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
const percentFormatter = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatMoney(amount: number): string {
  return moneyFormatter.format(amount)
}

/** Vote average as a whole score, half up: 8,33 is 8 and 8,5 is 9. The API already sends event averages rounded. */
export function formatAverage(value: number): string {
  return averageFormatter.format(value)
}

/** "25 de abril 2026" from an ISO date. Plain string slicing: `new Date(iso)` would shift the day with the timezone. */
export function formatLongDate(iso: string): string {
  const month = es.months[Number(iso.slice(5, 7)) - 1]?.toLowerCase() ?? ''
  return `${Number(iso.slice(8, 10))} de ${month} ${iso.slice(0, 4)}`
}

/** Percentage with two decimals and comma: 85,71%. */
export function formatPercent(value: number): string {
  return `${percentFormatter.format(value)}%`
}

const nameList = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

/** "Fer", "Fer y Risitos"; "e" before an i- sound is handled by Intl. */
export function formatNames(names: string[]): string {
  return nameList.format(names)
}

export function organizerLabel(count: number): string {
  return count > 1 ? es.organizers : es.organizer
}

/** "Enero", or "Enero – Febrero" for a period of two months. */
export function formatPeriod(months: number[]): string {
  return months.map((month) => es.months[month - 1] ?? '').join(' – ')
}
