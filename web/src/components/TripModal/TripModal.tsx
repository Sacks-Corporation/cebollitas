import type { FormEventHandler, Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { X } from 'lucide-react'

import { es } from '../../i18n/es'
import type { User } from '../../types'
import { AttendeePicker } from '../AttendeePicker'
import { Button } from '../Button'
import { DatePicker } from '../DatePicker'
import { Modal } from '../Modal'
import { TextField } from '../TextField'
import { DestinationsField, type DestinationRow } from './DestinationsField'
import { PhotosField } from './PhotosField'

export type TripModalProps = {
  titleId: string
  heading: string
  isClosing: boolean
  /** Saving or uploading: blocks closing and submitting. */
  isBusy: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  fields: {
    title: UseFormRegisterReturn
    description: UseFormRegisterReturn
  }
  errors: {
    title?: string
    description?: string
    startDate?: string
    endDate?: string
    attendees?: string
  }
  shakeKey: number
  descriptionCounter: string
  destinationRows: DestinationRow[]
  maxDestinations: number
  onAddDestination: () => void
  onRemoveDestination: (index: number) => void
  startValue: string
  onStartChange: (iso: string) => void
  onStartBlur: () => void
  startTriggerRef: Ref<HTMLButtonElement>
  endValue: string
  onEndChange: (iso: string) => void
  onEndBlur: () => void
  endTriggerRef: Ref<HTMLButtonElement>
  /** Earliest selectable end date: the start date, when set. */
  endMin?: string
  /** Latest selectable date (today) for both pickers. */
  dateMax: string
  photos: string[]
  maxPhotos: number
  isUploading: boolean
  onPhotoFile: (file: File) => void
  onPhotoRemove: (photo: string) => void
  users: User[]
  attendeeIds: string[]
  onAttendeesChange: (userIds: string[]) => void
  minAttendees: number
}

export function TripModal({
  titleId,
  heading,
  isClosing,
  isBusy,
  isSubmitting,
  onRequestClose,
  onSubmit,
  fields,
  errors,
  shakeKey,
  descriptionCounter,
  destinationRows,
  maxDestinations,
  onAddDestination,
  onRemoveDestination,
  startValue,
  onStartChange,
  onStartBlur,
  startTriggerRef,
  endValue,
  onEndChange,
  onEndBlur,
  endTriggerRef,
  endMin,
  dateMax,
  photos,
  maxPhotos,
  isUploading,
  onPhotoFile,
  onPhotoRemove,
  users,
  attendeeIds,
  onAttendeesChange,
  minAttendees,
}: TripModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isBusy}
      maxWidthClass="max-w-[600px]"
    >
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-[22px] sm:px-6">
          <h3 id={titleId} className="min-w-0 font-display text-2xl font-semibold tracking-[-.01em]">
            {heading}
          </h3>
          <button
            type="button"
            aria-label={es.close}
            onClick={onRequestClose}
            disabled={isBusy}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-app-hover text-ink-label outline-none transition-all duration-[250ms] hover:rotate-90 hover:bg-app-border-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:rotate-0 motion-reduce:transition-none sm:h-[38px] sm:w-[38px]"
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-[22px] overflow-y-auto overflow-x-hidden px-5 pb-5 pt-[18px] sm:px-6">
          <TextField label={es.title} field={fields.title} error={errors.title} shakeKey={shakeKey} />
          <TextField
            label={es.description}
            field={fields.description}
            error={errors.description}
            shakeKey={shakeKey}
            multiline
            counter={descriptionCounter}
          />

          <DestinationsField
            rows={destinationRows}
            max={maxDestinations}
            shakeKey={shakeKey}
            onAdd={onAddDestination}
            onRemove={onRemoveDestination}
          />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-4 gap-y-[22px]">
            <DatePicker
              label={es.startDate}
              value={startValue}
              onChange={onStartChange}
              onBlur={onStartBlur}
              ref={startTriggerRef}
              error={errors.startDate}
              shakeKey={shakeKey}
              max={dateMax}
            />
            <DatePicker
              label={es.endDate}
              value={endValue}
              onChange={onEndChange}
              onBlur={onEndBlur}
              ref={endTriggerRef}
              error={errors.endDate}
              shakeKey={shakeKey}
              min={endMin}
              max={dateMax}
            />
          </div>

          <PhotosField
            photos={photos}
            max={maxPhotos}
            isUploading={isUploading}
            onAddFile={onPhotoFile}
            onRemove={onPhotoRemove}
          />

          <AttendeePicker
            users={users}
            value={attendeeIds}
            onChange={onAttendeesChange}
            min={minAttendees}
            error={errors.attendees}
            shakeKey={shakeKey}
          />
        </div>

        <div className="flex justify-end gap-2.5 border-t border-app-border-soft px-5 pb-[22px] pt-4 sm:px-6">
          <Button variant="secondary" onClick={onRequestClose} disabled={isBusy || isClosing}>
            {es.cancel}
          </Button>
          <Button type="submit" isLoading={isSubmitting} disabled={isUploading || isClosing} className="min-w-[120px] px-6">
            {es.save}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
