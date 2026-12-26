import { useMemo, useState } from 'react'

import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useYear } from '../../contexts/YearContext'
import { es } from '../../i18n/es'
import { useCreateEvent, useDeleteEvent, useEvents, useUpdateEvent } from '../../hooks/useEvents'
import { useTrips } from '../../hooks/useTrips'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap } from '../../lib/avatars'
import { isPastRecord } from '../../lib/year'
import type { Event, EventType } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { MonthlyEventDetailModal } from '../../components/MonthlyEventDetailModal'
import { MonthlyVoteModal } from '../../components/MonthlyVoteModal'
import { EventsPage, type EventRow, type FilterView } from './EventsPage'
import type { EventListItem } from '../../components/EventCard'
import { EventDetailModal } from '../../components/EventDetailModal'
import { EventModal } from './EventModal'

// Only these types can be edited through EventModal. Editing a monthly event
// there would wipe its image, location and amount (the PUT replaces the event).
const EDITABLE_TYPES = new Set<EventType>(['regular', 'extended'])

const TYPE_FILTER_OPTIONS = [
  { value: '', label: es.filterAll },
  { value: 'regular', label: es.eventTypeRegular },
  { value: 'extended', label: es.eventTypeExtended },
  { value: 'monthly_event', label: es.eventTypeMonthly },
  { value: 'trip', label: es.eventTypeTrip },
]

const MONTH_FILTER_OPTIONS = [
  { value: '', label: es.filterAll },
  ...es.months.map((name, idx) => ({ value: String(idx + 1), label: name })),
]

type SortableItem = { item: EventListItem; sortKey: string }

export function EventsPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { selectedYear, isPastYear } = useYear()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Event | undefined>()
  const [detailsEvent, setDetailsEvent] = useState<Event | null>(null)
  const [monthlyEvent, setMonthlyEvent] = useState<Event | null>(null)
  const [votingEvent, setVotingEvent] = useState<Event | null>(null)
  const [deletingEvent, setDeletingEvent] = useState<Event | null>(null)
  const [month, setMonth] = useState('')
  const [eventType, setEventType] = useState('')
  const [attendeeId, setAttendeeId] = useState('')

  const { data: events = [], isLoading: eventsLoading } = useEvents({ month, type: eventType, attendeeId })
  const { data: trips = [], isLoading: tripsLoading } = useTrips({ month, attendeeId })
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const isInitialLoading = eventsLoading || tripsLoading || usersLoading
  const createEvent = useCreateEvent()
  const updateEvent = useUpdateEvent()
  const deleteEvent = useDeleteEvent()

  const members = useMemo(() => buildMemberMap(users), [users])

  const rows: EventRow[] = useMemo(() => {
    const eventItems: SortableItem[] = events.map((event) => ({
      item: { kind: 'event', data: event },
      sortKey: `${event.date}|${event.createdAt}`,
    }))
    const visibleTrips = eventType && eventType !== 'trip' ? [] : trips
    const tripItems: SortableItem[] = visibleTrips.map((trip) => ({
      item: { kind: 'trip', data: trip },
      sortKey: `${trip.startDate}|${trip.createdAt}`,
    }))
    return [...eventItems, ...tripItems]
      .sort((a, b) => b.sortKey.localeCompare(a.sortKey))
      .map(({ item }) => ({
        key: `${item.kind}-${item.data.id}`,
        item,
        canEdit:
          item.kind === 'event' &&
          !isPastRecord(item.data.date) &&
          user?.id === item.data.creatorId &&
          EDITABLE_TYPES.has(item.data.eventType),
        canDelete: item.kind === 'event' && !isPastRecord(item.data.date) && isAdmin,
      }))
  }, [events, trips, eventType, user?.id, isAdmin])

  const filters: FilterView[] = [
    { key: 'month', label: es.filterMonth, value: month, options: MONTH_FILTER_OPTIONS, onChange: setMonth },
    { key: 'type', label: es.filterType, value: eventType, options: TYPE_FILTER_OPTIONS, onChange: setEventType },
    {
      key: 'attendee',
      label: es.filterAttendee,
      value: attendeeId,
      options: [{ value: '', label: es.filterAll }, ...users.map((member) => ({ value: member.id, label: members.get(member.id)?.displayName ?? member.name }))],
      onChange: setAttendeeId,
    },
  ]

  const handleOpen = (event: Event) => {
    if (event.eventType === 'monthly_event') {
      setMonthlyEvent(event)
    } else {
      setDetailsEvent(event)
    }
  }

  return (
    <>
      <EventsPage
        filters={filters}
        hasFilters={Boolean(month || eventType || attendeeId)}
        isLoading={isInitialLoading}
        rows={rows}
        members={members}
        canCreate={!isPastYear}
        emptyMessage={isPastYear ? es.eventsEmptyPast.replace('{year}', String(selectedYear)) : es.noData}
        onClearFilters={() => {
          setMonth('')
          setEventType('')
          setAttendeeId('')
        }}
        onCreate={() => {
          setEditing(undefined)
          setShowModal(true)
        }}
        onOpen={handleOpen}
        onEdit={(event) => {
          setEditing(event)
          setShowModal(true)
        }}
        onDelete={setDeletingEvent}
      />

      {showModal ? (
        <EventModal
          users={users}
          initial={editing}
          onClose={() => setShowModal(false)}
          onSubmit={async (values) => {
            const isEditing = Boolean(editing)
            try {
              if (editing) {
                await updateEvent.mutateAsync({ id: editing.id, payload: values as never })
              } else {
                await createEvent.mutateAsync(values as never)
              }
              showToast(isEditing ? es.eventUpdatedSuccess : es.eventCreatedSuccess, 'success')
            } catch (err) {
              showToast(es.eventSaveError, 'error')
              throw err
            }
          }}
        />
      ) : null}

      {detailsEvent ? (
        <EventDetailModal eventId={detailsEvent.id} users={users} onClose={() => setDetailsEvent(null)} />
      ) : null}

      {monthlyEvent ? (
        <MonthlyEventDetailModal
          event={monthlyEvent}
          users={users}
          onClose={() => setMonthlyEvent(null)}
          onVote={(event) => {
            // One handler, one render: the detail unmounts as the vote modal mounts.
            setMonthlyEvent(null)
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
