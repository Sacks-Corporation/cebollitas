import { useId } from 'react'
import { useController, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { es } from '../../i18n/es'
import { useToast } from '../../contexts/ToastContext'
import { useUploadTripImage } from '../../hooks/useImages'
import { useModalClose } from '../../hooks/useModalClose'
import { todayIso } from '../../lib/calendar'
import type { Trip, TripPayload, User } from '../../types'
import { TripModal } from './TripModal'

export const MAX_TRIP_PHOTOS = 3
export const MAX_TRIP_DESTINATIONS = 10
const MIN_ATTENDEES = 4
const DESCRIPTION_MAX = 1000

const schema = z
  .object({
    title: z.string().trim().min(1, { error: es.titleRequired }).max(100),
    description: z.string().trim().min(1, { error: es.descriptionRequired }).max(DESCRIPTION_MAX),
    // Objects (not plain strings) so each row keeps a stable id while rows are added or removed.
    destinations: z
      .array(z.object({ value: z.string().trim().max(200, { error: es.destinationTooLong }) }))
      .min(1)
      .max(MAX_TRIP_DESTINATIONS),
    startDate: z.string().min(1, { error: es.startDateRequired }),
    endDate: z.string().min(1, { error: es.endDateRequired }),
    photos: z.array(z.string()).max(MAX_TRIP_PHOTOS),
    attendeeIds: z.array(z.string()).min(MIN_ATTENDEES, { error: es.tripMinAttendeesError }),
  })
  .superRefine((values, ctx) => {
    if (values.endDate && values.startDate && values.endDate < values.startDate) {
      ctx.addIssue({ code: 'custom', message: es.tripEndBeforeStartError, path: ['endDate'] })
    }
    if (values.endDate && values.endDate > todayIso()) {
      ctx.addIssue({ code: 'custom', message: es.tripEndDateFutureError, path: ['endDate'] })
    }
    // Reported on the offending row, so its input is the one marked and focused.
    const names = values.destinations.map((row) => row.value)
    if (!names.some(Boolean)) {
      ctx.addIssue({ code: 'custom', message: es.destinationsRequired, path: ['destinations', 0, 'value'] })
    }
    names.forEach((name, index) => {
      if (name && names.indexOf(name) !== index) {
        ctx.addIssue({ code: 'custom', message: es.destinationsDuplicated, path: ['destinations', index, 'value'] })
      }
    })
  })

type FormValues = z.infer<typeof schema>

export type TripModalContainerProps = {
  users: User[]
  initial?: Trip
  onClose: () => void
  onSubmit: (values: TripPayload) => Promise<void>
}

export function TripModalContainer({ users, initial, onClose, onSubmit }: TripModalContainerProps) {
  const titleId = useId()
  const { showToast } = useToast()
  const { register, handleSubmit, control, setValue, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          destinations: initial.destinations.map((value) => ({ value })),
          startDate: initial.startDate.slice(0, 10),
          endDate: initial.endDate.slice(0, 10),
          photos: initial.photos,
          attendeeIds: initial.attendeeIds,
        }
      : {
          title: '',
          description: '',
          destinations: [{ value: '' }],
          startDate: '',
          endDate: '',
          photos: [],
          attendeeIds: [],
        },
  })
  const { fields: destinationFields, append, remove } = useFieldArray({ control, name: 'destinations' })
  const { isSubmitting, errors, submitCount } = formState

  // Registration order is the order react-hook-form looks for the first error to focus: keep it as on screen.
  const title = register('title')
  const description = register('description')
  const destinationRows = destinationFields.map((field, index) => ({
    id: field.id,
    // Required and duplicated depend on every row: re-check them all when one changes.
    field: register(`destinations.${index}.value`, { deps: 'destinations' }),
    error: errors.destinations?.[index]?.value?.message,
  }))
  const { field: startDate } = useController({ control, name: 'startDate' })
  const { field: endDate } = useController({ control, name: 'endDate' })
  const { field: photos } = useController({ control, name: 'photos' })
  const { field: attendees } = useController({ control, name: 'attendeeIds' })
  const descriptionLength = useWatch({ control, name: 'description' }).length

  const uploadPhoto = useUploadTripImage()
  const isUploading = uploadPhoto.isPending
  const { isClosing, requestClose } = useModalClose(onClose)
  const isBusy = isSubmitting || isUploading

  const handleRequestClose = () => {
    if (!isBusy) {
      requestClose()
    }
  }

  const handlePhotoFile = async (file: File) => {
    if (photos.value.length >= MAX_TRIP_PHOTOS) {
      return
    }
    try {
      const url = await uploadPhoto.mutateAsync(file)
      setValue('photos', [...photos.value, url], { shouldValidate: true })
    } catch {
      showToast(es.imageUploadError, 'error')
    }
  }

  const submit = handleSubmit(async (values) => {
    if (isClosing || isUploading) {
      return
    }
    // Blank rows are just unused slots in the UI: never send them.
    const destinations = values.destinations.map((row) => row.value).filter(Boolean)
    try {
      await onSubmit({ ...values, destinations })
    } catch {
      // The page already reported the error; keep the form open to retry.
      return
    }
    requestClose()
  })

  return (
    <TripModal
      titleId={titleId}
      heading={initial ? es.editTrip : es.createTrip}
      isClosing={isClosing}
      isBusy={isBusy}
      isSubmitting={isSubmitting}
      onRequestClose={handleRequestClose}
      onSubmit={submit}
      fields={{ title, description }}
      errors={{
        title: errors.title?.message,
        description: errors.description?.message,
        startDate: errors.startDate?.message,
        endDate: errors.endDate?.message,
        attendees: errors.attendeeIds?.message,
      }}
      shakeKey={submitCount}
      descriptionCounter={`${descriptionLength}/${DESCRIPTION_MAX}`}
      destinationRows={destinationRows}
      maxDestinations={MAX_TRIP_DESTINATIONS}
      onAddDestination={() => append({ value: '' })}
      onRemoveDestination={remove}
      startValue={startDate.value}
      onStartChange={startDate.onChange}
      onStartBlur={startDate.onBlur}
      startTriggerRef={startDate.ref}
      endValue={endDate.value}
      onEndChange={endDate.onChange}
      onEndBlur={endDate.onBlur}
      endTriggerRef={endDate.ref}
      endMin={startDate.value || undefined}
      dateMax={todayIso()}
      photos={photos.value}
      maxPhotos={MAX_TRIP_PHOTOS}
      isUploading={isUploading}
      onPhotoFile={handlePhotoFile}
      onPhotoRemove={(url) =>
        setValue(
          'photos',
          photos.value.filter((photo) => photo !== url),
          { shouldValidate: true },
        )
      }
      users={users}
      attendeeIds={attendees.value}
      onAttendeesChange={attendees.onChange}
      minAttendees={MIN_ATTENDEES}
    />
  )
}
