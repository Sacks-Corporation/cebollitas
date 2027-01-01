import { useId, useMemo } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { es } from '../../../i18n/es'
import { useToast } from '../../../contexts/ToastContext'
import { useUploadMonthlyEventImage } from '../../../hooks/useImages'
import { useModalClose } from '../../../hooks/useModalClose'
import { daysInMonth, toIso } from '../../../lib/calendar'
import { formatNames, formatPeriod, organizerLabel } from '../../../lib/format'
import type { Event, User } from '../../../types'
import { MonthlyEventModal } from './MonthlyEventModal'

const MIN_ATTENDEES = 4
const DESCRIPTION_MAX = 1000
const DEFAULT_POSITION = '50% 50%'

type DateRange = { min: string; max: string; period: string }

/** `bimester` narrows the date when the card covers two months. */
const buildSchema = (bimester: DateRange | null) => z.object({
  title: z.string().trim().min(1, { error: es.titleRequired }).max(100),
  description: z.string().trim().min(1, { error: es.descriptionRequired }).max(DESCRIPTION_MAX),
  date: z
    .string()
    .min(1, { error: es.dateRequired })
    .refine((value) => Number(value.slice(0, 4)) === new Date().getFullYear(), {
      error: es.dateCurrentYearError,
    })
    .refine((value) => !bimester || (value >= bimester.min && value <= bimester.max), {
      error: es.dateBimesterError.replace('{period}', bimester?.period ?? ''),
    }),
  location: z.string().trim().min(1, { error: es.locationRequired }).max(200),
  // Kept as a string so an empty field fails (Number('') is 0); 0 itself is valid.
  amount: z
    .string()
    .trim()
    .min(1, { error: es.amountRequired })
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, { error: es.amountRequired }),
  imageUrl: z.string().min(1, { error: es.imageRequired }),
  imagePosition: z.string().default(DEFAULT_POSITION),
  attendeeIds: z.array(z.string()).min(MIN_ATTENDEES, { error: es.minAttendeesError }),
})

type FormValues = z.infer<ReturnType<typeof buildSchema>>
export type MonthlyEventSubmitValues = Omit<FormValues, 'amount'> & { amount: number }

export type MonthlyEventModalContainerProps = {
  /** Months covered by the card (one or two). */
  months: number[]
  /** Display names; empty when nobody is assigned. */
  organizerNames: string[]
  users: User[]
  initial?: Event
  onClose: () => void
  onSubmit: (values: MonthlyEventSubmitValues) => Promise<void>
}

export function MonthlyEventModalContainer({
  months,
  organizerNames,
  users,
  initial,
  onClose,
  onSubmit,
}: MonthlyEventModalContainerProps) {
  const titleId = useId()
  const { showToast } = useToast()
  const currentYear = new Date().getFullYear()
  const periodLabel = formatPeriod(months)
  const isBimester = months.length > 1
  const firstMonth = months[0]
  const lastMonth = months[months.length - 1]
  const dateMin = isBimester ? toIso(currentYear, firstMonth, 1) : `${currentYear}-01-01`
  const dateMax = isBimester
    ? toIso(currentYear, lastMonth, daysInMonth(currentYear, lastMonth))
    : `${currentYear}-12-31`
  const schema = useMemo(
    () => buildSchema(isBimester ? { min: dateMin, max: dateMax, period: periodLabel } : null),
    [isBimester, dateMin, dateMax, periodLabel],
  )
  const { register, handleSubmit, control, setValue, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          date: initial.date.slice(0, 10),
          location: initial.location ?? '',
          amount: initial.amount === null ? '' : String(initial.amount),
          imageUrl: initial.imageUrl ?? '',
          imagePosition: initial.imagePosition ?? DEFAULT_POSITION,
          attendeeIds: initial.attendeeIds,
        }
      : {
          title: '',
          description: '',
          date: '',
          location: '',
          amount: '',
          imageUrl: '',
          imagePosition: DEFAULT_POSITION,
          attendeeIds: [],
        },
  })
  // Registration order is the order react-hook-form looks for the first error to focus: keep it as on screen.
  const title = register('title')
  const description = register('description')
  const { field: date } = useController({ control, name: 'date' })
  const amount = register('amount')
  const location = register('location')
  const { field: image } = useController({ control, name: 'imageUrl' })
  const { field: attendees } = useController({ control, name: 'attendeeIds' })
  const imagePosition = useWatch({ control, name: 'imagePosition' }) ?? DEFAULT_POSITION
  const descriptionLength = useWatch({ control, name: 'description' }).length

  const uploadImage = useUploadMonthlyEventImage()
  const isUploading = uploadImage.isPending
  const { isClosing, requestClose } = useModalClose(onClose)
  const { isSubmitting, errors, submitCount } = formState
  const isBusy = isSubmitting || isUploading

  const handleRequestClose = () => {
    if (!isBusy) {
      requestClose()
    }
  }

  const handleFileSelected = async (file: File) => {
    try {
      const url = await uploadImage.mutateAsync(file)
      setValue('imageUrl', url, { shouldValidate: true })
      setValue('imagePosition', DEFAULT_POSITION)
    } catch {
      showToast(es.imageUploadError, 'error')
    }
  }

  const submit = handleSubmit(async (values) => {
    if (isClosing || isUploading) {
      return
    }
    try {
      await onSubmit({ ...values, amount: Number(values.amount) })
    } catch {
      // The page already reported the error; keep the form open to retry.
      return
    }
    requestClose()
  })

  return (
    <MonthlyEventModal
      titleId={titleId}
      heading={initial ? es.editMonthlyEvent : es.createMonthlyEvent}
      subtitle={`${periodLabel} · ${organizerLabel(organizerNames.length)}: ${
        organizerNames.length ? formatNames(organizerNames) : es.monthUnassigned
      }`}
      amountHint={isBimester ? es.amountSuggestedCap : undefined}
      isClosing={isClosing}
      isBusy={isBusy}
      isSubmitting={isSubmitting}
      onRequestClose={handleRequestClose}
      onSubmit={submit}
      fields={{ title, description, amount, location }}
      errors={{
        title: errors.title?.message,
        description: errors.description?.message,
        date: errors.date?.message,
        amount: errors.amount?.message,
        location: errors.location?.message,
        image: errors.imageUrl?.message,
        attendees: errors.attendeeIds?.message,
      }}
      shakeKey={submitCount}
      descriptionCounter={`${descriptionLength}/${DESCRIPTION_MAX}`}
      dateValue={date.value}
      onDateChange={date.onChange}
      onDateBlur={date.onBlur}
      dateTriggerRef={date.ref}
      dateMin={dateMin}
      dateMax={dateMax}
      imageUrl={image.value}
      imagePosition={imagePosition}
      isUploading={isUploading}
      imageInputRef={image.ref}
      onImageBlur={image.onBlur}
      onImageFile={handleFileSelected}
      onImagePositionChange={(position) => setValue('imagePosition', position)}
      onImageClear={() => {
        setValue('imageUrl', '', { shouldValidate: true })
        setValue('imagePosition', DEFAULT_POSITION)
      }}
      users={users}
      attendeeIds={attendees.value}
      onAttendeesChange={attendees.onChange}
      minAttendees={MIN_ATTENDEES}
    />
  )
}
