import type { FormEvent } from 'react'

import { es } from '../../i18n/es'
import { Button } from '../Button'
import { Modal } from '../Modal'

export type ScoreKey = 'fun' | 'cost' | 'originality'

export type ScoreField = {
  key: ScoreKey
  label: string
  value: number
  /** e.g. "7 / 10". */
  valueLabel: string
  /** 0-100 position of the thumb. */
  percent: number
}

export type MonthlyVoteModalProps = {
  titleId: string
  eventTitle: string
  fields: ScoreField[]
  min: number
  max: number
  isClosing: boolean
  isPending: boolean
  onChange: (key: ScoreKey, value: number) => void
  onSubmit: () => void
  onRequestClose: () => void
}

const STEPS = Array.from({ length: 10 }, (_, index) => index)

type ScoreSliderProps = {
  field: ScoreField
  min: number
  max: number
  disabled: boolean
  onChange: (value: number) => void
}

/**
 * Drawn slider (rail, fill, dots, thumb) with a transparent native range on top, so
 * mouse drag, touch and keyboard keep working. The container has a 12px side margin
 * and the input overflows it by 12px, which makes the 24px native thumb center match
 * the drawn thumb: `left: calc(percent% - 12px)`.
 */
function ScoreSlider({ field, min, max, disabled, onChange }: ScoreSliderProps) {
  const inputId = `vote-${field.key}`
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label htmlFor={inputId} className="text-sm font-semibold">
          {field.label}
        </label>
        <span
          aria-hidden="true"
          className="inline-flex h-[26px] items-center rounded-full bg-event-monthly-soft px-2.5 text-[12.5px] font-bold tabular-nums text-event-monthly-deep"
        >
          {field.valueLabel}
        </span>
      </div>
      <div className="relative mx-3 h-7">
        <div aria-hidden="true" className="absolute -left-3 -right-3 top-[11px] h-1.5 rounded-full bg-app-surface-muted" />
        <div
          aria-hidden="true"
          className="score-fill absolute -left-3 top-[11px] h-1.5 rounded-full transition-[width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
          style={{ width: `calc(${field.percent}% + 12px)` }}
        />
        {STEPS.map((step) => (
          <span
            key={step}
            aria-hidden="true"
            className={`pointer-events-none absolute top-3 h-1 w-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${
              step + min <= field.value ? 'bg-app-surface' : 'bg-app-field'
            }`}
            style={{ left: `calc(${(step / (STEPS.length - 1)) * 100}% - 2px)` }}
          />
        ))}
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={1}
          value={field.value}
          disabled={disabled}
          aria-valuetext={field.valueLabel}
          onChange={(event) => onChange(Number(event.target.value))}
          className="score-range peer absolute -top-1.5 left-[-12px] h-10 w-[calc(100%+24px)] opacity-0"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 h-6 w-6 rounded-full border-[3px] border-event-monthly-accent bg-app-surface shadow-[0_4px_12px_rgba(91,63,160,.28)] transition-[left] duration-300 ease-[cubic-bezier(.3,1.3,.5,1)] peer-focus-visible:ring-4 peer-focus-visible:ring-event-monthly-accent/40 motion-reduce:transition-none"
          style={{ left: `calc(${field.percent}% - 12px)` }}
        />
      </div>
      <div aria-hidden="true" className="flex justify-between text-[11px] text-ink-disabled">
        <span>{es.voteScaleMin}</span>
        <span>{es.voteScaleMax}</span>
      </div>
    </div>
  )
}

export function MonthlyVoteModal({
  titleId,
  eventTitle,
  fields,
  min,
  max,
  isClosing,
  isPending,
  onChange,
  onSubmit,
  onRequestClose,
}: MonthlyVoteModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isPending}
      maxWidthClass="max-w-[460px]"
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-col gap-1 px-5 pb-2 pt-6 sm:px-[26px]">
          <h3 id={titleId} className="font-display text-2xl font-semibold">
            {es.rankMonthlyEvent}
          </h3>
          <span className="text-sm font-semibold text-event-monthly-ink [overflow-wrap:anywhere]">{eventTitle}</span>
          <span className="text-[13px] text-ink-muted">{es.voteHint}</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto overflow-x-hidden px-5 pb-2 pt-4 sm:px-[26px]">
          {fields.map((field) => (
            <ScoreSlider
              key={field.key}
              field={field}
              min={min}
              max={max}
              disabled={isPending}
              onChange={(value) => onChange(field.key, value)}
            />
          ))}
        </div>
        <div className="flex justify-end gap-2.5 px-5 pb-6 pt-4 sm:px-[26px]">
          <Button variant="secondary" onClick={onRequestClose} disabled={isPending || isClosing}>
            {es.cancel}
          </Button>
          <Button type="submit" variant="monthly" isLoading={isPending} disabled={isClosing} className="min-w-[120px] px-6">
            {es.save}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
