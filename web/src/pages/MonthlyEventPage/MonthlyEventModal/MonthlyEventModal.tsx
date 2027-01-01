import type { FormEventHandler, Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { X } from 'lucide-react'

import { es } from '../../../i18n/es'
import type { User } from '../../../types'
import { AttendeePicker } from '../../../components/AttendeePicker'
import { Button } from '../../../components/Button'
import { DatePicker } from '../../../components/DatePicker'
import { Modal } from '../../../components/Modal'
import { TextField } from '../../../components/TextField'
import { ImageField } from './ImageField'

export type MonthlyEventModalProps = {
  titleId: string
  heading: string
  subtitle: string
  /** Informative text under the amount field. */
  amountHint?: string
  isClosing: boolean
  /** Saving or uploading: blocks closing and submitting. */
  isBusy: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  fields: {
    title: UseFormRegisterReturn
    description: UseFormRegisterReturn
    amount: UseFormRegisterReturn
    location: UseFormRegisterReturn
  }
  errors: {
    title?: string
    description?: string
    date?: string
    amount?: string
    location?: string
    image?: string
    attendees?: string
  }
  shakeKey: number
  descriptionCounter: string
  dateValue: string
  onDateChange: (iso: string) => void
  onDateBlur: () => void
  dateTriggerRef: Ref<HTMLButtonElement>
  dateMin: string
  dateMax: string
  imageUrl: string
  imagePosition: string
  isUploading: boolean
  imageInputRef: Ref<HTMLInputElement>
  onImageBlur: () => void
  onImageFile: (file: File) => void
  onImagePositionChange: (position: string) => void
  onImageClear: () => void
  users: User[]
  attendeeIds: string[]
  onAttendeesChange: (userIds: string[]) => void
  minAttendees: number
}

export function MonthlyEventModal({
  titleId,
  heading,
  subtitle,
  amountHint,
  isClosing,
  isBusy,
  isSubmitting,
  onRequestClose,
  onSubmit,
  fields,
  errors,
  shakeKey,
  descriptionCounter,
  dateValue,
  onDateChange,
  onDateBlur,
  dateTriggerRef,
  dateMin,
  dateMax,
  imageUrl,
  imagePosition,
  isUploading,
  imageInputRef,
  onImageBlur,
  onImageFile,
  onImagePositionChange,
  onImageClear,
  users,
  attendeeIds,
  onAttendeesChange,
  minAttendees,
}: MonthlyEventModalProps) {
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
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 id={titleId} className="font-display text-2xl font-semibold tracking-[-.01em]">
              {heading}
            </h3>
            <p className="text-[13px] text-ink-muted [overflow-wrap:anywhere]">{subtitle}</p>
          </div>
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

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-4 gap-y-[22px]">
            <DatePicker
              label={es.date}
              value={dateValue}
              onChange={onDateChange}
              onBlur={onDateBlur}
              ref={dateTriggerRef}
              error={errors.date}
              shakeKey={shakeKey}
              min={dateMin}
              max={dateMax}
            />
            <TextField
              label={es.amount}
              field={fields.amount}
              error={errors.amount}
              shakeKey={shakeKey}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              helperText={amountHint}
            />
          </div>

          <TextField label={es.location} field={fields.location} error={errors.location} shakeKey={shakeKey} />

          <ImageField
            imageUrl={imageUrl}
            position={imagePosition}
            isUploading={isUploading}
            error={errors.image}
            shakeKey={shakeKey}
            inputRef={imageInputRef}
            onBlur={onImageBlur}
            onFileSelected={onImageFile}
            onPositionChange={onImagePositionChange}
            onClear={onImageClear}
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
