import type { FormEventHandler, Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'
import { X } from 'lucide-react'

import { es } from '../../../i18n/es'
import type { AvatarMember } from '../../../lib/avatars'
import { CANCHA_OPTIONS, CEBOLLITAS_WINNERS, CEBOLLITAS_WINNER_STYLES } from '../../../lib/cebollitas'
import type { Cancha, CebollitasWinner, User } from '../../../types'
import { Button } from '../../../components/Button'
import { DatePicker } from '../../../components/DatePicker'
import { Modal } from '../../../components/Modal'
import { TextField } from '../../../components/TextField'
import { UserSelect } from '../../../components/UserSelect'
import type { CebollitasPitchEditorContainerProps } from '../CebollitasPitchEditor/CebollitasPitchEditor.container'
import { CebollitasPitchEditor } from '../CebollitasPitchEditor'

export type CebollitasMatchModalProps = {
  titleId: string
  heading: string
  isClosing: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  shakeKey: number
  dateValue: string
  onDateChange: (iso: string) => void
  onDateBlur: () => void
  dateTriggerRef: Ref<HTMLButtonElement>
  dateMin: string
  dateMax: string
  dateError?: string
  organizers: User[]
  members: Map<string, AvatarMember>
  organizerId: string
  onOrganizerChange: (userId: string) => void
  organizerError?: string
  cancha: Cancha
  onCanchaChange: (cancha: Cancha) => void
  winner: CebollitasWinner
  onWinnerChange: (winner: CebollitasWinner) => void
  editor: CebollitasPitchEditorContainerProps
  figuraField: UseFormRegisterReturn
  figuraError?: string
}

type SegmentOption<T extends string | number> = {
  value: T
  label: string
  ariaLabel?: string
  activeInk: string
}

type SegmentedProps<T extends string | number> = {
  name: string
  legend: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** Pill track with a white thumb sliding under the active option. */
function Segmented<T extends string | number>({ name, legend, options, value, onChange }: SegmentedProps<T>) {
  const activeIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  )

  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1.5 px-1 text-xs font-semibold text-ink-muted">{legend}</legend>
      {/* The grid lives in a div: a fixed-height fieldset does not stretch its grid rows. */}
      <div
        className="relative grid h-14 rounded-[18px] bg-app-chip p-[5px]"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute bottom-[5px] left-[5px] top-[5px] rounded-[14px] bg-white shadow-[0_4px_12px_rgba(60,90,130,.12)] transition-transform duration-[350ms] ease-[cubic-bezier(.3,1.3,.5,1)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - 10px) / ${options.length})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className={clsx(
              'relative flex cursor-pointer items-center justify-center rounded-[14px] px-1 text-center text-sm font-semibold transition-colors duration-[250ms] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-400',
              option.value === value ? option.activeInk : 'text-ink-disabled',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              aria-label={option.ariaLabel}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const CANCHA_SEGMENTS: SegmentOption<Cancha>[] = CANCHA_OPTIONS.map((value) => ({
  value,
  label: String(value),
  ariaLabel: es.canchaOption.replace('{n}', String(value)),
  activeInk: 'text-primary-700',
}))

const WINNER_SEGMENTS: SegmentOption<CebollitasWinner>[] = CEBOLLITAS_WINNERS.map((value) => ({
  value,
  label: value === 'draw' ? es.resultDraw : value === 'team1' ? es.team1 : es.team2,
  activeInk: CEBOLLITAS_WINNER_STYLES[value].activeInk,
}))

export function CebollitasMatchModal({
  titleId,
  heading,
  isClosing,
  isSubmitting,
  onRequestClose,
  onSubmit,
  shakeKey,
  dateValue,
  onDateChange,
  onDateBlur,
  dateTriggerRef,
  dateMin,
  dateMax,
  dateError,
  organizers,
  members,
  organizerId,
  onOrganizerChange,
  organizerError,
  cancha,
  onCanchaChange,
  winner,
  onWinnerChange,
  editor,
  figuraField,
  figuraError,
}: CebollitasMatchModalProps) {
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

        {/* The body grows while the calendar is open so it is not cut off. */}
        <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto overflow-x-hidden px-5 pb-5 pt-[18px] transition-[min-height] duration-[250ms] ease-out has-[[role=dialog]]:min-h-[min(456px,calc(100dvh-14rem))] motion-reduce:transition-none sm:px-6">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-4 gap-y-[22px]">
            <DatePicker
              label={es.date}
              value={dateValue}
              onChange={onDateChange}
              onBlur={onDateBlur}
              ref={dateTriggerRef}
              error={dateError}
              shakeKey={shakeKey}
              min={dateMin}
              max={dateMax}
            />
            <div className="flex flex-col gap-1.5">
              <UserSelect
                label={es.organizer}
                users={organizers}
                value={organizerId}
                onChange={onOrganizerChange}
                noneLabel={es.organizerPlaceholder}
                members={members}
              />
              {organizerError ? (
                <p role="alert" className="pl-4 text-[12.5px] text-error">
                  {organizerError}
                </p>
              ) : null}
            </div>
          </div>

          <Segmented name="cancha" legend={es.cancha} options={CANCHA_SEGMENTS} value={cancha} onChange={onCanchaChange} />

          <CebollitasPitchEditor {...editor} />

          <Segmented
            name="winner"
            legend={es.winner}
            options={WINNER_SEGMENTS}
            value={winner}
            onChange={onWinnerChange}
          />

          <TextField label={es.cebollitasFiguraLabel} field={figuraField} error={figuraError} shakeKey={shakeKey} />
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
