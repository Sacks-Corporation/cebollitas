import { es } from '../../../i18n/es'
import { memberFor, type AvatarMember } from '../../../lib/avatars'
import { formatPhotoCount, formatTripDateRange } from '../../../lib/trips'
import { resolveApiUrl } from '../../../services/api'
import type { Trip } from '../../../types'
import { TripCard } from './TripCard'

export type TripCardContainerProps = {
  trip: Trip
  index: number
  members: Map<string, AvatarMember>
  canEdit: boolean
  canDelete: boolean
  onEdit: (trip: Trip) => void
  onDelete: (trip: Trip) => void
}

export function TripCardContainer({ trip, index, members, canEdit, canDelete, onEdit, onDelete }: TripCardContainerProps) {
  const cover = trip.photos[0]
  return (
    <TripCard
      index={index}
      href={`/events/trips/${trip.id}`}
      title={trip.title}
      dateRange={formatTripDateRange(trip)}
      destinations={trip.destinations}
      coverSrc={cover ? resolveApiUrl(cover) : null}
      photoCountLabel={formatPhotoCount(trip.photos.length)}
      members={trip.attendeeIds.map((id) => memberFor(members, id))}
      totalAttendees={trip.attendeeIds.length}
      attendeesLabel={`${trip.attendeeIds.length} ${es.eventAttendeesCount}`}
      editLabel={canEdit ? `${es.editTrip}: ${trip.title}` : null}
      deleteLabel={canDelete ? `${es.deleteAction}: ${trip.title}` : null}
      onEdit={() => onEdit(trip)}
      onDelete={() => onDelete(trip)}
    />
  )
}
