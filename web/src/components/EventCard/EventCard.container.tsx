import { es } from '../../i18n/es'
import { memberFor, type AvatarMember } from '../../lib/avatars'
import { EVENT_TYPE_STYLES } from '../../lib/eventTypes'
import { formatNames, organizerLabel } from '../../lib/format'
import { organizerIdsOf } from '../../lib/organizers'
import type { Event, Trip } from '../../types'
import { EventCard } from './EventCard'

export type EventListItem = { kind: 'event'; data: Event } | { kind: 'trip'; data: Trip }

export type EventCardContainerProps = {
  item: EventListItem
  index: number
  members: Map<string, AvatarMember>
  canEdit: boolean
  canDelete: boolean
  onOpen: (event: Event) => void
  onEdit: (event: Event) => void
  onDelete: (event: Event) => void
}

const STACK_SIZE = 4

export function EventCardContainer({ item, index, members, canEdit, canDelete, onOpen, onEdit, onDelete }: EventCardContainerProps) {
  const isTrip = item.kind === 'trip'
  const data = item.data
  const style = EVENT_TYPE_STYLES[isTrip ? 'trip' : item.data.eventType]
  // Plain string slicing: `new Date(iso)` would shift the day with the timezone.
  const date = isTrip ? item.data.startDate : item.data.date
  const attendeesText = `${data.attendeeIds.length} ${es.eventAttendeesCount}`

  const organizerNames = isTrip
    ? []
    : organizerIdsOf(item.data).flatMap((id) => members.get(id)?.displayName ?? [])
  const where = isTrip
    ? `${es.destinations}: ${item.data.destinations.join(' · ')}`
    : `${organizerLabel(organizerNames.length)}: ${organizerNames.length ? formatNames(organizerNames) : es.noOrganizer}`

  return (
    <EventCard
      title={data.title}
      badgeLabel={style.label}
      badgeClass={style.badge}
      cardClass={style.card}
      day={String(Number(date.slice(8, 10)))}
      month={es.monthsShort[Number(date.slice(5, 7)) - 1] ?? ''}
      meta={`${where} · ${attendeesText}`}
      members={data.attendeeIds.slice(0, STACK_SIZE).map((id) => memberFor(members, id))}
      totalAttendees={data.attendeeIds.length}
      index={index}
      href={isTrip ? `/events/trips/${data.id}` : undefined}
      onOpen={isTrip ? undefined : () => onOpen(item.data as Event)}
      editLabel={canEdit ? `${es.editEvent}: ${data.title}` : undefined}
      deleteLabel={canDelete ? `${es.deleteAction}: ${data.title}` : undefined}
      onEdit={() => onEdit(item.data as Event)}
      onDelete={() => onDelete(item.data as Event)}
    />
  )
}
