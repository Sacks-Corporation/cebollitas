// TEMPORARY: the web may be deployed minutes before the API, so responses can
// still lack the array fields. Once the API is live everywhere, drop the
// fallbacks (and the deprecated fields in `types`). Read organizers only here.
import { es } from '../i18n/es'
import type { Event, EventDetail, MonthlyEventCard, UserRef } from '../types'

export function organizerIdsOf(event: Event): string[] {
  return event.organizerIds ?? (event.organizerId ? [event.organizerId] : [])
}

export function organizersOf(detail: EventDetail): UserRef[] {
  return detail.organizers ?? (detail.organizer ? [detail.organizer] : [])
}

/** Also sends the legacy field: an API not yet updated would save the event without its organizer. */
export function withLegacyOrganizer<T extends { organizerIds: string[] }>(payload: T) {
  return { ...payload, organizerId: payload.organizerIds[0] ?? null }
}

/** Assigned organizer names; empty when nobody is assigned. */
export function organizerNamesOf(card: MonthlyEventCard): string[] {
  if (card.organizerNames) {
    return card.organizerNames
  }
  return card.organizerName && card.organizerName !== es.monthUnassigned ? [card.organizerName] : []
}

/** Months the card covers. */
export function monthsOf(card: MonthlyEventCard): number[] {
  return card.months ?? [card.month]
}
