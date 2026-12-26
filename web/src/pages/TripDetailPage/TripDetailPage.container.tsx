import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useDeleteTrip, useTrip, useUpdateTrip } from '../../hooks/useTrips'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap } from '../../lib/avatars'
import { formatTripDateRange } from '../../lib/trips'
import { isPastRecord } from '../../lib/year'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { TripModal } from '../../components/TripModal'
import { PhotoLightbox } from './PhotoLightbox'
import { TripDetailPage } from './TripDetailPage'

export function TripDetailPageContainer() {
  const { tripId } = useParams<{ tripId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const navigationType = useNavigationType()
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { data: trip, isLoading: tripLoading, isError } = useTrip(tripId)
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const updateTrip = useUpdateTrip()
  const deleteTrip = useDeleteTrip()

  const [selectedPhoto, setSelectedPhoto] = useState(0)
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLightboxOpen, setLightboxOpen] = useState(false)

  const members = useMemo(() => buildMemberMap(users), [users])

  // Entering from a scrolled list lands at the top; reload and back keep the browser's restoration (POP).
  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }
  }, [tripId, navigationType])

  const handleBack = () => {
    // 'default' is the first entry of the session (direct link): there is no previous page in the app.
    if (location.key !== 'default') {
      navigate(-1)
    } else {
      navigate('/events/trips', { replace: true })
    }
  }

  const photos = trip?.photos ?? []
  // Clamped during render: editing the trip can drop the photo we were looking at.
  const activePhoto = photos.length > 0 ? Math.min(selectedPhoto, photos.length - 1) : 0

  const detail = trip
    ? {
        trip,
        dateRange: formatTripDateRange(trip),
        // Ids that match no user are skipped.
        attendees: trip.attendeeIds.flatMap((id) => {
          const member = members.get(id)
          return member ? [member] : []
        }),
        // Trips seeded before the ABM existed have no creator, so only admins can edit those.
        canEdit: !isPastRecord(trip.endDate) && (isAdmin || (Boolean(trip.creatorId) && trip.creatorId === user?.id)),
        canDelete: !isPastRecord(trip.endDate) && isAdmin,
      }
    : null

  return (
    <>
      <TripDetailPage
        isLoading={tripLoading || usersLoading}
        detail={isError ? null : detail}
        activePhoto={activePhoto}
        onBack={handleBack}
        onSelectPhoto={setSelectedPhoto}
        onExpandPhoto={() => setLightboxOpen(true)}
        onEdit={() => setIsEditing(true)}
        onDelete={() => setIsDeleting(true)}
      />

      {trip && isEditing ? (
        <TripModal
          users={users}
          initial={trip}
          onClose={() => setIsEditing(false)}
          onSubmit={async (values) => {
            try {
              await updateTrip.mutateAsync({ tripId: trip.id, payload: values })
              showToast(es.tripUpdatedSuccess, 'success')
            } catch (err) {
              showToast(es.tripSaveError, 'error')
              throw err
            }
          }}
        />
      ) : null}

      {trip && isDeleting ? (
        <ConfirmDialog
          title={es.deleteTripTitle}
          message={`${es.deleteTripConfirm}\n\n"${trip.title}"`}
          confirmLabel={es.deleteAction}
          pendingLabel={es.deletingTrip}
          danger
          isPending={deleteTrip.isPending}
          onCancel={() => setIsDeleting(false)}
          onConfirm={async () => {
            try {
              await deleteTrip.mutateAsync(trip.id)
              showToast(es.tripDeletedSuccess, 'success')
              navigate('/events/trips', { replace: true })
            } catch {
              showToast(es.tripDeleteError, 'error')
            }
          }}
        />
      ) : null}

      {trip && isLightboxOpen && photos.length > 0 ? (
        <PhotoLightbox
          photos={photos}
          title={trip.title}
          activeIndex={activePhoto}
          onIndexChange={setSelectedPhoto}
          onClose={() => setLightboxOpen(false)}
        />
      ) : null}
    </>
  )
}
