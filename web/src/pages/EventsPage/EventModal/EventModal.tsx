import type { FormEventHandler, Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'
import { X } from 'lucide-react'

import { es } from '../../../i18n/es'
import type { User } from '../../../types'
import { AttendeePicker } from '../../../components/AttendeePicker'
import { Button } from '../../../components/Button'
import { DatePicker } from '../../../components/DatePicker'
import { Modal } from '../../../components/Modal'
import { TextField } from '../../../components/TextField'
import { UserSelect } from '../../../components/UserSelect'

export type EventModalProps = {
  titleId: string
  heading: string
  isClosing: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  fields: {
    title: UseFormRegisterReturn
    description: UseFormRegisterReturn
    eventType: UseFormRegisterReturn
  }
  errors: { title?: string; description?: string; date?: string; attendees?: string }
  dateValue: string
  onDateChange: (iso: string) => void
  onDateBlur: () => void
  dateTriggerRef: Ref<HTMLButtonElement>
  dateMin: string
  dateMax: string
  shakeKey: number
  descriptionCounter: string
  eventType: 'regular' | 'extended'
  users: User[]
  organizerId: string
  onOrganizerChange: (userId: string) => void
  attendeeIds: string[]
  onAttendeesChange: (userIds: string[]) => void
  minAttendees: number
}

const SEGMENTS = [
  { value: 'regular', label: es.eventTypeRegular },
  { value: 'extended', label: es.eventTypeExtended },
] as const

export function EventModal({
  titleId,
  heading,
  isClosing,
  isSubmitting,
  onRequestClose,
  onSubmit,
  fields,
  errors,
  dateValue,
  onDateChange,
  onDateBlur,
  dateTriggerRef,
  dateMin,
  dateMax,
  shakeKey,
  descriptionCounter,
  eventType,
  users,
  organizerId,
  onOrganizerChange,
  attendeeIds,
  onAttendeesChange,
  minAttendees,
}: EventModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isSubmitting}
      maxWidthClass="max-w-[600px]"
    >
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pb-2 pt-[22px] sm:px-6">
          <h3 id={titleId} className="font-display text-2xl font-semibold tracking-[-.01em]">
            {heading}
          </h3>
          <button
            type="button"
            aria-label={es.close}
            onClick={onRequestClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-[#F2F6FA] text-ink-label outline-none transition-all duration-[250ms] hover:rotate-90 hover:bg-[#E6EEF7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 sm:h-[38px] sm:w-[38px]"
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

            <fieldset className="relative m-0 grid h-14 min-w-0 grid-cols-2 rounded-[18px] border-0 bg-app-chip p-[5px]">
              <legend className="sr-only">{es.eventType}</legend>
              <span
                aria-hidden="true"
                className={clsx(
                  'absolute bottom-[5px] top-[5px] w-[calc(50%-5px)] rounded-[14px] bg-white shadow-[0_4px_12px_rgba(60,90,130,.12)] transition-[left] duration-[350ms] ease-[cubic-bezier(.3,1.3,.5,1)]',
                  eventType === 'extended' ? 'left-1/2' : 'left-[5px]',
                )}
              />
              {SEGMENTS.map((segment) => (
                <label
                  key={segment.value}
                  className={clsx(
                    'relative flex cursor-pointer items-center justify-center rounded-[14px] text-sm font-semibold transition-colors duration-[250ms] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-400',
                    eventType === segment.value ? 'text-ink' : 'text-ink-disabled',
                  )}
                >
                  <input type="radio" value={segment.value} {...fields.eventType} className="sr-only" />
                  {segment.label}
                </label>
              ))}
            </fieldset>
          </div>

          {eventType !== 'extended' ? (
            <div className="animate-fade-up-sm">
              <UserSelect
                label={es.organizer}
                users={users}
                value={organizerId}
                onChange={onOrganizerChange}
                noneLabel={es.noOrganizer}
              />
            </div>
          ) : null}

          <AttendeePicker
            users={users}
            value={attendeeIds}
            onChange={onAttendeesChange}
            min={minAttendees}
            error={errors.attendees}
            shakeKey={shakeKey}
          />
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#EEF2F7] px-5 pb-[22px] pt-4 sm:px-6">
          <Button variant="secondary" onClick={onRequestClose} disabled={isSubmitting || isClosing}>
            {es.cancel}
          </Button>
          <Button type="submit" isLoading={isSubmitting} disabled={isClosing} className="min-w-[120px] px-6">
            {es.save}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
