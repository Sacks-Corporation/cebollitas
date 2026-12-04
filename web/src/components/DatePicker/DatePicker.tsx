import type { KeyboardEvent, Ref, RefObject } from 'react'
import clsx from 'clsx'
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'

import { es } from '../../i18n/es'

export type CalendarCell = {
  iso: string
  day: number
  /** Full date for screen readers, e.g. "3 de diciembre de 2026". */
  label: string
  disabled: boolean
  selected: boolean
  isToday: boolean
  isTabbable: boolean
}

export type MonthCell = {
  month: number
  label: string
  fullLabel: string
  disabled: boolean
  selected: boolean
}

export type DatePickerProps = {
  label: string
  labelId: string
  panelId: string
  errorId: string
  titleId: string
  displayValue: string
  placeholder: string
  error?: string
  shakeKey: number
  isOpen: boolean
  isMonthsMode: boolean
  headerLabel: string
  direction: 'next' | 'prev' | null
  animationKey: string
  cells: (CalendarCell | null)[][]
  months: MonthCell[]
  hasValue: boolean
  todayDisabled: boolean
  prevDisabled: boolean
  nextDisabled: boolean
  prevLabel: string
  nextLabel: string
  rootRef: RefObject<HTMLDivElement | null>
  panelRef: RefObject<HTMLDivElement | null>
  triggerRef: Ref<HTMLButtonElement>
  onToggle: () => void
  onPanelKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onGridKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onToggleMode: () => void
  onPrev: () => void
  onNext: () => void
  onPickDay: (iso: string) => void
  onPickMonth: (month: number) => void
  onToday: () => void
  onClear: () => void
}

const FOCUS =
  'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-400'

const ARROW = `grid h-10 w-10 place-items-center rounded-full text-ink-secondary transition-colors duration-200 hover:bg-[#F0F5FB] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent ${FOCUS}`

const TEXT_BUTTON = `h-10 rounded-full px-3 text-sm font-semibold text-primary-500 transition-colors duration-200 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${FOCUS}`

/** Field-looking trigger (same look as UserSelect) with a calendar popup. */
export function DatePicker({
  label,
  labelId,
  panelId,
  errorId,
  titleId,
  displayValue,
  placeholder,
  error,
  shakeKey,
  isOpen,
  isMonthsMode,
  headerLabel,
  direction,
  animationKey,
  cells,
  months,
  hasValue,
  todayDisabled,
  prevDisabled,
  nextDisabled,
  prevLabel,
  nextLabel,
  rootRef,
  panelRef,
  triggerRef,
  onToggle,
  onPanelKeyDown,
  onGridKeyDown,
  onToggleMode,
  onPrev,
  onNext,
  onPickDay,
  onPickMonth,
  onToday,
  onClear,
}: DatePickerProps) {
  const shake = error ? (shakeKey % 2 === 0 ? 'animate-shake-a' : 'animate-shake-b') : ''
  const slide = direction === 'next' ? 'animate-cal-next' : direction === 'prev' ? 'animate-cal-prev' : ''

  return (
    <div className="flex flex-col gap-1.5">
      <div ref={rootRef} className={clsx('relative', shake)}>
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          aria-labelledby={`${labelId} ${labelId}-value`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onClick={onToggle}
          className={clsx(
            'flex h-14 w-full items-center justify-between rounded-2xl border-[1.5px] bg-white pl-4 pr-3.5 text-left text-[15px] outline-none transition-[border-color,box-shadow] duration-200',
            error
              ? 'border-error-border focus-visible:shadow-[0_0_0_4px_rgba(229,138,155,.18)]'
              : isOpen
                ? 'border-primary-400 shadow-[0_0_0_4px_rgba(127,174,220,.2)]'
                : 'border-app-field focus-visible:border-primary-400 focus-visible:shadow-[0_0_0_4px_rgba(127,174,220,.2)]',
            isOpen && error && 'shadow-[0_0_0_4px_rgba(229,138,155,.18)]',
          )}
        >
          <span id={`${labelId}-value`} className={displayValue ? 'text-ink' : 'text-[#9AA6B6]'}>
            {displayValue || placeholder}
          </span>
          <Calendar
            size={18}
            aria-hidden="true"
            className={clsx('shrink-0 transition-colors duration-200', isOpen ? 'text-primary-500' : 'text-ink-disabled')}
          />
        </button>
        <span
          id={labelId}
          className={clsx(
            'pointer-events-none absolute -top-[9px] left-3 bg-white px-1.5 text-xs font-semibold',
            error ? 'text-error' : isOpen ? 'text-primary-500' : 'text-ink-disabled',
          )}
        >
          {label}
        </span>

        {isOpen ? (
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={es.datePickerLabel}
            onKeyDown={onPanelKeyDown}
            className="absolute left-0 top-[calc(100%+6px)] z-[5] w-[304px] scroll-mb-5 max-w-[calc(100vw-4.5rem)] animate-dropdown-pop overflow-hidden rounded-[20px] border border-app-border-soft bg-white p-2 text-ink shadow-[0_18px_40px_rgba(60,90,130,.18)]"
          >
            <div className="flex items-center justify-between gap-1 pl-1">
              <button
                type="button"
                aria-expanded={isMonthsMode}
                aria-label={`${es.datePickerChooseMonth}: ${headerLabel}`}
                onClick={onToggleMode}
                className={`flex h-10 items-center gap-1 rounded-full px-3 font-display text-base font-semibold transition-colors duration-200 hover:bg-[#F0F5FB] ${FOCUS}`}
              >
                <span id={titleId} aria-live="polite">
                  {headerLabel}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={clsx('transition-transform duration-[250ms]', isMonthsMode && 'rotate-180')}
                />
              </button>
              <div className="flex">
                <button type="button" aria-label={prevLabel} disabled={prevDisabled} onClick={onPrev} className={ARROW}>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" aria-label={nextLabel} disabled={nextDisabled} onClick={onNext} className={ARROW}>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div key={animationKey} className={clsx('min-h-[272px]', slide)}>
              {isMonthsMode ? (
                <div className="grid grid-cols-3 gap-1 px-1 py-2">
                  {months.map((month) => (
                    <button
                      key={month.month}
                      type="button"
                      data-month={month.month}
                      aria-label={`${month.fullLabel}`}
                      aria-pressed={month.selected}
                      disabled={month.disabled}
                      onClick={() => onPickMonth(month.month)}
                      className={clsx(
                        'h-11 rounded-full text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-35',
                        FOCUS,
                        month.selected
                          ? 'bg-primary-200 font-semibold text-primary-900'
                          : 'hover:bg-[#F0F5FB] disabled:hover:bg-transparent',
                      )}
                    >
                      {month.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div role="grid" aria-labelledby={titleId} onKeyDown={onGridKeyDown} className="px-1">
                  <div role="row" className="grid grid-cols-7">
                    {es.weekdaysShort.map((short, index) => (
                      <span
                        key={index}
                        role="columnheader"
                        aria-label={es.weekdaysLong[index]}
                        className="grid h-8 place-items-center text-xs font-semibold text-ink-muted"
                      >
                        {short}
                      </span>
                    ))}
                  </div>
                  {cells.map((row, rowIndex) => (
                    <div key={rowIndex} role="row" className="grid grid-cols-7">
                      {row.map((cell, colIndex) => (
                        <div key={colIndex} role="gridcell" aria-selected={cell ? cell.selected : undefined} className="grid h-10 place-items-center">
                          {cell ? (
                            <button
                              type="button"
                              data-iso={cell.iso}
                              tabIndex={cell.isTabbable ? 0 : -1}
                              disabled={cell.disabled}
                              aria-label={cell.label}
                              aria-current={cell.isToday ? 'date' : undefined}
                              onClick={() => onPickDay(cell.iso)}
                              className={clsx(
                                'h-9 w-9 rounded-full border-[1.5px] text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:text-ink-disabled disabled:opacity-40',
                                FOCUS,
                                cell.selected
                                  ? 'border-transparent bg-primary-200 font-semibold text-primary-900'
                                  : cell.isToday
                                    ? 'border-primary-400 hover:bg-[#F0F5FB] disabled:hover:bg-transparent'
                                    : 'border-transparent hover:bg-[#F0F5FB] disabled:hover:bg-transparent',
                              )}
                            >
                              {cell.day}
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-1 pt-1">
              <button type="button" disabled={todayDisabled} onClick={onToday} className={TEXT_BUTTON}>
                {es.datePickerToday}
              </button>
              {hasValue ? (
                <button type="button" onClick={onClear} className={TEXT_BUTTON}>
                  {es.datePickerClear}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="animate-fade-in-sm pl-4 text-[12.5px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
