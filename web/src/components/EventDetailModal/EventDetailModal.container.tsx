import { useId, useMemo } from 'react'

import { es } from '../../i18n/es'
import { useEventDetail } from '../../hooks/useEvents'
import { useModalClose } from '../../hooks/useModalClose'
import { buildMemberMap, memberFor } from '../../lib/avatars'
import { EVENT_TYPE_STYLES } from '../../lib/eventTypes'
import { formatNames, organizerLabel } from '../../lib/format'
import { organizersOf } from '../../lib/organizers'
import type { User } from '../../types'
import { EventDetailModal, type EventDetailView } from './EventDetailModal'

type Props = {
  eventId: string
  users: User[]
  onClose: () => void
}

export function EventDetailModalContainer({ eventId, users, onClose }: Props) {
  const titleId = useId()
  const { data: detail, isLoading } = useEventDetail(eventId)
  const { isClosing, requestClose } = useModalClose(onClose)
  const members = useMemo(() => buildMemberMap(users), [users])

  const organizerNames = detail
    ? organizersOf(detail).map((ref) => memberFor(members, ref.id, ref.name, ref.nickname).displayName)
    : []

  const view: EventDetailView | null = detail
    ? {
        title: detail.title,
        description: detail.description,
        badgeLabel: EVENT_TYPE_STYLES[detail.eventType].label,
        inkClass: EVENT_TYPE_STYLES[detail.eventType].ink,
        gradientClass: EVENT_TYPE_STYLES[detail.eventType].gradient,
        // Plain string slicing: `new Date(iso)` would shift the day with the timezone.
        meta: `${Number(detail.date.slice(8, 10))} de ${es.months[Number(detail.date.slice(5, 7)) - 1]} · ${organizerLabel(organizerNames.length)}: ${
          organizerNames.length ? formatNames(organizerNames) : es.noOrganizer
        }`,
        people: detail.attendees.map((attendee) => memberFor(members, attendee.id, attendee.name, attendee.nickname, attendee.photoId)),
      }
    : null

  return <EventDetailModal titleId={titleId} isLoading={isLoading} view={view} isClosing={isClosing} onRequestClose={requestClose} />
}
