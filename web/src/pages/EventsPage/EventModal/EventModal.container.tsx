import { useId } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { es } from '../../../i18n/es'
import { useModalClose } from '../../../hooks/useModalClose'
import { organizerIdsOf } from '../../../lib/organizers'
import type { Event, EventType, User } from '../../../types'
import { EventModal } from './EventModal'

const MIN_ATTENDEES = 4
const DESCRIPTION_MAX = 1000

const schema = z.object({
  title: z.string().trim().min(1, { error: es.titleRequired }).max(100),
  description: z.string().trim().min(1, { error: es.descriptionRequired }).max(DESCRIPTION_MAX),
  date: z
    .string()
    .min(1, { error: es.dateRequired })
    .refine((value) => Number(value.slice(0, 4)) === new Date().getFullYear(), {
      error: es.dateCurrentYearError,
    }),
  eventType: z.enum(['regular', 'extended']),
  attendeeIds: z.array(z.string()).min(MIN_ATTENDEES, { error: es.minAttendeesError }),
  organizerId: z.string(),
})

type FormValues = z.infer<typeof schema>
type SubmitValues = Omit<FormValues, 'organizerId'> & { organizerIds: string[] }

const editableTypes = new Set<EventType>(['regular', 'extended'])

type Props = {
  users: User[]
  initial?: Event
  onClose: () => void
  onSubmit: (values: SubmitValues) => Promise<void>
}

export function EventModalContainer({ users, initial, onClose, onSubmit }: Props) {
  const titleId = useId()
  const currentYear = new Date().getFullYear()
  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          date: initial.date.slice(0, 10),
          eventType: editableTypes.has(initial.eventType) ? (initial.eventType as 'regular' | 'extended') : 'regular',
          attendeeIds: initial.attendeeIds,
          organizerId: organizerIdsOf(initial)[0] ?? '',
        }
      : { title: '', description: '', date: '', eventType: 'regular', attendeeIds: [], organizerId: '' },
  })
  // Registration order is the order react-hook-form looks for the first error to focus: keep it as on screen.
  const fields = {
    title: register('title'),
    description: register('description'),
    eventType: register('eventType'),
  }
  const { field: date } = useController({ control, name: 'date' })
  const { field: attendees } = useController({ control, name: 'attendeeIds' })
  const { field: organizer } = useController({ control, name: 'organizerId' })
  const eventType = useWatch({ control, name: 'eventType' })
  const descriptionLength = useWatch({ control, name: 'description' }).length

  const { isClosing, requestClose } = useModalClose(onClose)
  const { isSubmitting, errors, submitCount } = formState

  const handleRequestClose = () => {
    if (!isSubmitting) {
      requestClose()
    }
  }

  const submit = handleSubmit(async (values) => {
    if (isClosing) {
      return
    }
    const { organizerId, ...rest } = values
    const organizerIds = rest.eventType === 'extended' || organizerId === '' ? [] : [organizerId]
    try {
      await onSubmit({ ...rest, organizerIds })
    } catch {
      // The page already reported the error; keep the form open to retry.
      return
    }
    requestClose()
  })

  return (
    <EventModal
      titleId={titleId}
      heading={initial ? es.editEvent : es.createEvent}
      isClosing={isClosing}
      isSubmitting={isSubmitting}
      onRequestClose={handleRequestClose}
      onSubmit={submit}
      fields={fields}
      errors={{
        title: errors.title?.message,
        description: errors.description?.message,
        date: errors.date?.message,
        attendees: errors.attendeeIds?.message,
      }}
      dateValue={date.value}
      onDateChange={date.onChange}
      onDateBlur={date.onBlur}
      dateTriggerRef={date.ref}
      dateMin={`${currentYear}-01-01`}
      dateMax={`${currentYear}-12-31`}
      shakeKey={submitCount}
      descriptionCounter={`${descriptionLength}/${DESCRIPTION_MAX}`}
      eventType={eventType}
      users={users}
      organizerId={organizer.value}
      onOrganizerChange={organizer.onChange}
      attendeeIds={attendees.value}
      onAttendeesChange={attendees.onChange}
      minAttendees={MIN_ATTENDEES}
    />
  )
}
