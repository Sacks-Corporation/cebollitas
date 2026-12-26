import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useYear } from '../../contexts/YearContext'
import { useCreateTrip, useDeleteTrip, useTrips, useUpdateTrip } from '../../hooks/useTrips'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap } from '../../lib/avatars'
import { isPastRecord } from '../../lib/year'
import type { Trip } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { TripModal } from '../../components/TripModal'
import { TripEventPage } from './TripEventPage'

export function TripEventPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { selectedYear, isPastYear } = useYear()
  const { data: trips = [], isLoading: tripsLoading } = useTrips()
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const createTrip = useCreateTrip()
  const updateTrip = useUpdateTrip()
  const deleteTrip = useDeleteTrip()

  const [showModal, setShowModal] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>()
  const [deletingTrip, setDeletingTrip] = useState<Trip | null>(null)

  const members = useMemo(() => buildMemberMap(users), [users])

  // Trips seeded before the ABM existed have no creator, so only admins can edit those.
  const rows = trips.map((trip) => ({
    trip,
    canEdit: !isPastRecord(trip.endDate) && (isAdmin || (Boolean(trip.creatorId) && trip.creatorId === user?.id)),
    canDelete: !isPastRecord(trip.endDate) && isAdmin,
  }))

  return (
    <>
      <TripEventPage
        isLoading={tripsLoading || usersLoading}
        rows={rows}
        members={members}
        canCreate={!isPastYear}
        emptyMessage={isPastYear ? es.tripsEmptyPast.replace('{year}', String(selectedYear)) : es.tripsEmpty}
        onCreate={() => {
          setEditingTrip(undefined)
          setShowModal(true)
        }}
        onEdit={(trip) => {
          setEditingTrip(trip)
          setShowModal(true)
        }}
        onDelete={setDeletingTrip}
      />

      {showModal ? (
        <TripModal
          users={users}
          initial={editingTrip}
          onClose={() => setShowModal(false)}
          onSubmit={async (values) => {
            try {
              if (editingTrip) {
                await updateTrip.mutateAsync({ tripId: editingTrip.id, payload: values })
                showToast(es.tripUpdatedSuccess, 'success')
              } else {
                await createTrip.mutateAsync(values)
                showToast(es.tripCreatedSuccess, 'success')
              }
            } catch (err) {
              showToast(es.tripSaveError, 'error')
              throw err
            }
          }}
        />
      ) : null}

      {deletingTrip ? (
        <ConfirmDialog
          title={es.deleteTripTitle}
          message={`${es.deleteTripConfirm}\n\n"${deletingTrip.title}"`}
          confirmLabel={es.deleteAction}
          pendingLabel={es.deletingTrip}
          danger
          isPending={deleteTrip.isPending}
          onCancel={() => setDeletingTrip(null)}
          onConfirm={async () => {
            try {
              await deleteTrip.mutateAsync(deletingTrip.id)
              showToast(es.tripDeletedSuccess, 'success')
              setDeletingTrip(null)
            } catch {
              showToast(es.tripDeleteError, 'error')
            }
          }}
        />
      ) : null}
    </>
  )
}
