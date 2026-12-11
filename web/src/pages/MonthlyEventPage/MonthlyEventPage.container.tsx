import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useDeleteEvent } from '../../hooks/useEvents'
import { useCreateMonthlyEvent, useMonthlyEvents, useUpdateMonthlyEvent } from '../../hooks/useMonthlyEvents'
import { useUsers } from '../../hooks/useUsers'
import { useHasVotedMany } from '../../hooks/useVotes'
import { buildMemberMap } from '../../lib/avatars'
import { canVoteEvent } from '../../lib/votes'
import type { Event, MonthlyEventCard } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { MonthlyEventDetailModal } from '../../components/MonthlyEventDetailModal'
import { MonthlyVoteModal } from '../../components/MonthlyVoteModal'
import { MonthlyEventPage, type MonthItem } from './MonthlyEventPage'
import { MonthlyEventModal, type MonthlyEventSubmitValues } from './MonthlyEventModal'

export function MonthlyEventPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { data: cards = [], isLoading: cardsLoading } = useMonthlyEvents()
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const createMonthlyEvent = useCreateMonthlyEvent()
  const updateMonthlyEvent = useUpdateMonthlyEvent()
  const deleteEvent = useDeleteEvent()

  const [editingCard, setEditingCard] = useState<{ card: MonthlyEventCard; event?: Event } | null>(null)
  const [votingEvent, setVotingEvent] = useState<Event | null>(null)
  const [detailsEvent, setDetailsEvent] = useState<Event | null>(null)
  const [deletingEvent, setDeletingEvent] = useState<Event | null>(null)

  const members = useMemo(() => buildMemberMap(users), [users])
  const eventIds = useMemo(
    () => cards.map((card) => card.event?.id).filter((id): id is string => Boolean(id)),
    [cards],
  )
  const votedStatus = useHasVotedMany(eventIds)
  const currentMonth = new Date().getMonth() + 1

  const editingOrganizerUser = editingCard ? users.find((member) => member.name === editingCard.card.organizerName) : undefined
  const editingOrganizerLabel =
    (editingOrganizerUser && members.get(editingOrganizerUser.id)?.displayName) || editingCard?.card.organizerName || ''

  const items: MonthItem[] = cards.map((card) => {
    // The assigned organizer is matched by name; "Sin asignar" matches nobody.
    const organizerUser = users.find((member) => member.name === card.organizerName)
    const isAssignedOrganizer = Boolean(organizerUser && user && organizerUser.id === user.id)
    const isCurrentMonth = card.month === currentMonth
    const isCreator = Boolean(card.event && user && card.event.creatorId === user.id)
    return {
      card,
      organizer: organizerUser ? members.get(organizerUser.id) : undefined,
      isCurrentMonth,
      showOrganizeNotice: !card.event && isAssignedOrganizer && isCurrentMonth,
      canCreate: !card.event && (isAdmin || (isAssignedOrganizer && isCurrentMonth)),
      canEdit: Boolean(card.event) && (isAdmin || isAssignedOrganizer || isCreator),
      canDelete: isAdmin && Boolean(card.event),
      // `votedStatus` is undefined while loading: only offer the vote once we know it was not cast.
      canVote: Boolean(card.event) && canVoteEvent(card.event!, user?.id) && votedStatus[card.event!.id] === false,
    }
  })

  const handleSubmit = async (values: MonthlyEventSubmitValues) => {
    if (!editingCard) {
      return
    }
    const organizerUser = users.find((member) => member.name === editingCard.card.organizerName)
    const isAssignedOrganizer = Boolean(organizerUser && user && organizerUser.id === user.id)
    const payload = {
      ...values,
      eventType: 'monthly_event' as const,
      organizerId: organizerUser?.id ?? null,
    }
    try {
      if (editingCard.event) {
        await updateMonthlyEvent.mutateAsync({ eventId: editingCard.event.id, payload })
        showToast(es.eventUpdatedSuccess, 'success')
      } else {
        await createMonthlyEvent.mutateAsync({
          month: editingCard.card.month,
          payload,
          asAdmin: isAdmin && !isAssignedOrganizer,
        })
        showToast(es.eventCreatedSuccess, 'success')
      }
    } catch (err) {
      showToast(es.eventSaveError, 'error')
      throw err
    }
  }

  return (
    <>
      <MonthlyEventPage
        isLoading={cardsLoading || usersLoading}
        items={items}
        onOpen={setDetailsEvent}
        onCreate={(card) => setEditingCard({ card })}
        onEdit={(card) => setEditingCard({ card, event: card.event ?? undefined })}
        onDelete={setDeletingEvent}
        onVote={setVotingEvent}
      />

      {editingCard ? (
        <MonthlyEventModal
          monthLabel={es.months[editingCard.card.month - 1] ?? ''}
          organizerName={editingOrganizerLabel}
          users={users}
          initial={editingCard.event}
          onClose={() => setEditingCard(null)}
          onSubmit={handleSubmit}
        />
      ) : null}

      {detailsEvent ? (
        <MonthlyEventDetailModal
          event={detailsEvent}
          users={users}
          onClose={() => setDetailsEvent(null)}
          onVote={(event) => {
            // One handler, one render: the detail unmounts as the vote modal mounts.
            setDetailsEvent(null)
            setVotingEvent(event)
          }}
        />
      ) : null}

      {votingEvent ? <MonthlyVoteModal event={votingEvent} onClose={() => setVotingEvent(null)} /> : null}

      {deletingEvent ? (
        <ConfirmDialog
          title={es.deleteEventTitle}
          message={`${es.deleteEventConfirm}\n\n"${deletingEvent.title}"`}
          confirmLabel={es.deleteAction}
          pendingLabel={es.deletingEvent}
          danger
          isPending={deleteEvent.isPending}
          onCancel={() => setDeletingEvent(null)}
          onConfirm={async () => {
            try {
              await deleteEvent.mutateAsync(deletingEvent.id)
              showToast(es.eventDeletedSuccess, 'success')
              setDeletingEvent(null)
            } catch {
              showToast(es.eventDeleteError, 'error')
            }
          }}
        />
      ) : null}
    </>
  )
}
