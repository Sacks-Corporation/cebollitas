import type { FormEventHandler, Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'
import { X } from 'lucide-react'

import { es } from '../../../i18n/es'
import type { AvatarMember } from '../../../lib/avatars'
import { MATCH_RESULTS, MATCH_RESULT_STYLES } from '../../../lib/matches'
import type { MatchResult, User } from '../../../types'
import { Avatar } from '../../../components/Avatar'
import { Button } from '../../../components/Button'
import { DatePicker } from '../../../components/DatePicker'
import { Modal } from '../../../components/Modal'
import { TextField } from '../../../components/TextField'
import { UserSelect } from '../../../components/UserSelect'

export type LockedMatch = {
  name: string
  photoUrl: string | null
  initials: string
  toneClass: string
  resultLabel: string
  resultClass: string
}

export type MatchModalProps = {
  titleId: string
  heading: string
  isClosing: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  fields: {
    result: UseFormRegisterReturn
    goals: UseFormRegisterReturn
    stadium: UseFormRegisterReturn
  }
  errors: { date?: string; goals?: string; stadium?: string }
  shakeKey: number
  showPlayerPicker: boolean
  players: User[]
  members: Map<string, AvatarMember>
  playerId: string
  onPlayerChange: (userId: string) => void
  result: MatchResult
  /** Editing: player and result are read-only (the API does not allow changing them). */
  locked: LockedMatch | null
  dateValue: string
  onDateChange: (iso: string) => void
  onDateBlur: () => void
  dateTriggerRef: Ref<HTMLButtonElement>
  dateMin: string
  dateMax: string
}

export function MatchModal({
  titleId,
  heading,
  isClosing,
  isSubmitting,
  onRequestClose,
  onSubmit,
  fields,
  errors,
  shakeKey,
  showPlayerPicker,
  players,
  members,
  playerId,
  onPlayerChange,
  result,
  locked,
  dateValue,
  onDateChange,
  onDateBlur,
  dateTriggerRef,
  dateMin,
  dateMax,
}: MatchModalProps) {
  const resultIndex = MATCH_RESULTS.indexOf(result)

  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isSubmitting}
      maxWidthClass="max-w-[520px]"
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
            className="grid h-10 w-10 place-items-center rounded-full bg-app-hover text-ink-label outline-none transition-all duration-[250ms] hover:rotate-90 hover:bg-app-border-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 sm:h-[38px] sm:w-[38px]"
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        {/* This form is shorter than the calendar: the body grows while it is open so it is not cut off. */}
        <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto overflow-x-hidden px-5 pb-5 pt-[18px] transition-[min-height] duration-[250ms] ease-out has-[[role=dialog]]:min-h-[min(456px,calc(100dvh-14rem))] motion-reduce:transition-none sm:px-6">
          {showPlayerPicker ? (
            <UserSelect
              label={es.matchPlayer}
              users={players}
              value={playerId}
              onChange={onPlayerChange}
              noneLabel={es.matchPlayerSelf}
              members={members}
            />
          ) : null}

          {locked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-app-chip px-4 py-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar initials={locked.initials} toneClass={locked.toneClass} imageUrl={locked.photoUrl} size={32} />
                <span className="truncate text-[15px] font-semibold text-ink">{locked.name}</span>
              </span>
              <span
                className={clsx(
                  'inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold',
                  locked.resultClass,
                )}
              >
                {locked.resultLabel}
              </span>
            </div>
          ) : (
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className="sr-only">{es.matchResult}</legend>
              {/* The grid lives in a div: a fixed-height fieldset does not stretch its grid rows. */}
              <div className="relative grid h-14 grid-cols-3 rounded-[18px] bg-app-chip p-[5px]">
                <span
                  aria-hidden="true"
                  className="absolute bottom-[5px] left-[5px] top-[5px] w-[calc((100%-10px)/3)] rounded-[14px] bg-app-surface shadow-chip transition-transform duration-[350ms] ease-[cubic-bezier(.3,1.3,.5,1)] motion-reduce:transition-none"
                  style={{ transform: `translateX(${Math.max(resultIndex, 0) * 100}%)` }}
                />
                {MATCH_RESULTS.map((value) => (
                  <label
                    key={value}
                    className={clsx(
                      'relative flex cursor-pointer items-center justify-center rounded-[14px] text-sm font-semibold transition-colors duration-[250ms] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-400',
                      result === value ? MATCH_RESULT_STYLES[value].activeInk : 'text-ink-disabled',
                    )}
                  >
                    <input type="radio" value={value} {...fields.result} className="sr-only" />
                    {MATCH_RESULT_STYLES[value].label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-4 gap-y-[22px]">
            <DatePicker
              label={es.matchDate}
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
              label={es.matchGoals}
              field={fields.goals}
              error={errors.goals}
              shakeKey={shakeKey}
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
            />
          </div>

          <TextField label={es.matchStadium} field={fields.stadium} error={errors.stadium} shakeKey={shakeKey} />
        </div>

        <div className="flex justify-end gap-2.5 border-t border-app-border-soft px-5 pb-[22px] pt-4 sm:px-6">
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
