import { es } from '../i18n/es'

const moneyFormatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const averageFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })
const myAverageFormatter = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const percentFormatter = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatMoney(amount: number): string {
  return moneyFormatter.format(amount)
}

/** Event average as the API rounds it (one decimal): 8,4 or 8. */
export function formatAverage(value: number): string {
  return averageFormatter.format(value)
}

/** Personal average with two decimals: 8,33. */
export function formatMyAverage(value: number): string {
  return myAverageFormatter.format(value)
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
