import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useYear } from '../../contexts/YearContext'
import { useDeleteEvent } from '../../hooks/useEvents'
import { useCreateMonthlyEvent, useMonthlyEvents, useUpdateMonthlyEvent } from '../../hooks/useMonthlyEvents'
import { useUsers } from '../../hooks/useUsers'
import { useHasVotedMany } from '../../hooks/useVotes'
import { buildMemberMap } from '../../lib/avatars'
import { monthsOf, organizerNamesOf } from '../../lib/organizers'
import { canVoteEvent } from '../../lib/votes'
import { currentYear, isPastRecord } from '../../lib/year'
import type { Event, MonthlyEventCard } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { MonthlyEventDetailModal } from '../../components/MonthlyEventDetailModal'
import { MonthlyVoteModal } from '../../components/MonthlyVoteModal'
import { MonthlyEventPage, type MonthItem } from './MonthlyEventPage'
import { MonthlyEventModal, type MonthlyEventSubmitValues } from './MonthlyEventModal'

export function MonthlyEventPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { selectedYear, isPastYear } = useYear()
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
  // UTC like the year. No month is "current" outside the current year.
  const currentMonth = selectedYear === currentYear() ? new Date().getUTCMonth() + 1 : null

  // Assigned organizers are matched by name.
  const assigneesOf = (card: MonthlyEventCard) =>
    organizerNamesOf(card).map((name) => ({ name, user: users.find((member) => member.name === name) }))
  const isAssignedTo = (card: MonthlyEventCard) =>
    Boolean(user) && assigneesOf(card).some((assignee) => assignee.user?.id === user!.id)

  const items: MonthItem[] = cards.map((card) => {
    const isAssignedOrganizer = isAssignedTo(card)
    const isCurrentMonth = currentMonth !== null && monthsOf(card).includes(currentMonth)
    const isCreator = Boolean(card.event && user && card.event.creatorId === user.id)
    const isEditable = Boolean(card.event) && !isPastRecord(card.event!.date)
    return {
      card,
      organizers: assigneesOf(card).map((assignee) => ({
        name: assignee.name,
        member: assignee.user ? members.get(assignee.user.id) : undefined,
      })),
      isCurrentMonth,
      showOrganizeNotice: !card.event && isAssignedOrganizer && isCurrentMonth,
      canCreate: !isPastYear && !card.event && (isAdmin || (isAssignedOrganizer && isCurrentMonth)),
      canEdit: isEditable && (isAdmin || isAssignedOrganizer || isCreator),
      canDelete: isEditable && isAdmin,
      // `votedStatus` is undefined while loading: only offer the vote once we know it was not cast.
      canVote: Boolean(card.event) && canVoteEvent(card.event!, user?.id) && votedStatus[card.event!.id] === false,
    }
  })

  const handleSubmit = async (values: MonthlyEventSubmitValues) => {
    if (!editingCard) {
      return
    }
    const isAssignedOrganizer = isAssignedTo(editingCard.card)
    // No organizers in the payload: the API takes them from the assignments.
    const payload = { ...values, eventType: 'monthly_event' as const }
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
          months={monthsOf(editingCard.card)}
          organizerNames={assigneesOf(editingCard.card).map(
            (assignee) => (assignee.user && members.get(assignee.user.id)?.displayName) || assignee.name,
          )}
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
