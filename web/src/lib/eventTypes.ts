import { es } from '../i18n/es'
import type { EventType } from '../types'

export type EventTypeStyle = {
  label: string
  /** Pill / date block: tinted background + ink. */
  badge: string
  /** Ink only, for text over a gradient. */
  ink: string
  /** Card surface and border. */
  card: string
  /** Header gradient of the detail modal. */
  gradient: string
}

// Full class names so Tailwind can see them statically.
export const EVENT_TYPE_STYLES: Record<EventType, EventTypeStyle> = {
  regular: {
    label: es.eventTypeRegular,
    badge: 'bg-event-regular-bg text-event-regular-ink',
    ink: 'text-event-regular-ink',
    card: 'bg-app-surface border-app-border',
    gradient: 'bg-[linear-gradient(160deg,var(--surface),var(--regular-bg))]',
  },
  extended: {
    label: es.eventTypeExtended,
    badge: 'bg-event-extended-bg text-event-extended-ink',
    ink: 'text-event-extended-ink',
    card: 'bg-app-surface border-app-border',
    gradient: 'bg-[linear-gradient(160deg,var(--surface),var(--extended-bg))]',
  },
  monthly_event: {
    label: es.eventTypeMonthly,
    badge: 'bg-event-monthly-bg text-event-monthly-ink',
    ink: 'text-event-monthly-ink',
    card: 'bg-event-monthly-card border-event-monthly-border',
    gradient: 'bg-[linear-gradient(160deg,var(--monthly-card),var(--monthly-bg))]',
  },
  trip: {
    label: es.eventTypeTrip,
    badge: 'bg-event-trip-bg text-event-trip-ink',
    ink: 'text-event-trip-ink',
    card: 'bg-event-trip-card border-event-trip-border',
    gradient: 'bg-[linear-gradient(160deg,var(--trip-card),var(--trip-bg))]',
  },
  sports_bonus: {
    label: es.eventTypeSportsBonus,
    badge: 'bg-avatar-5-bg text-avatar-5-ink',
    ink: 'text-avatar-5-ink',
    card: 'bg-app-surface border-app-border',
    gradient: 'bg-[linear-gradient(160deg,var(--surface),var(--av-5-bg))]',
  },
}
