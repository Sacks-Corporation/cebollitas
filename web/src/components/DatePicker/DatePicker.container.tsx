import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type Ref } from 'react'

import { es } from '../../i18n/es'
import { useDismiss } from '../../hooks/useDismiss'
import {
  addDays,
  addMonths,
  addYears,
  clampIso,
  daysInMonth,
  formatDisplay,
  isMonthOutOfRange,
  isOutOfRange,
  isYearOutOfRange,
  monthGrid,
  parseIso,
  toIso,
  todayIso,
  weekdayIndex,
} from '../../lib/calendar'
import { DatePicker, type CalendarCell, type MonthCell } from './DatePicker'

export type DatePickerContainerProps = {
  label: string
  /** ISO 'YYYY-MM-DD' or ''. */
  value: string
  onChange: (iso: string) => void
  onBlur?: () => void
  /** Ref of the trigger button, so react-hook-form can focus it on errors. */
  ref?: Ref<HTMLButtonElement>
  error?: string
  /** Changes on every failed submit to replay the shake. */
  shakeKey?: number
  /** Inclusive ISO bounds. */
  min?: string
  max?: string
}

type Direction = 'next' | 'prev' | null

const FOCUSABLE = 'button:not([disabled])'

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') {
    ref(node)
  } else if (ref) {
    ref.current = node
  }
}

export function DatePickerContainer({ label, value, onChange, onBlur, ref, error, shakeKey = 0, min, max }: DatePickerContainerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<'days' | 'months'>('days')
  const [view, setView] = useState({ year: 2000, month: 1 })
  const [focusedIso, setFocusedIso] = useState('')
  const [direction, setDirection] = useState<Direction>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const focusIntent = useRef(false)
  const labelId = useId()
  const panelId = useId()
  const errorId = useId()
  const titleId = useId()

  const setTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  const close = (returnFocus: boolean) => {
    setIsOpen(false)
    onBlur?.()
    if (returnFocus) {
      triggerRef.current?.focus()
    }
  }

  useDismiss(rootRef, isOpen, (reason) => close(reason === 'escape'))

  const today = todayIso()

  const open = () => {
    const target = clampIso(value && parseIso(value) ? value : today, min, max)
    const parts = parseIso(target)!
    setFocusedIso(target)
    setView({ year: parts.year, month: parts.month })
    setMode('days')
    setDirection(null)
    focusIntent.current = true
    setIsOpen(true)
  }

  const moveView = (year: number, month: number, dir: Direction) => {
    setView({ year, month })
    setDirection(dir)
  }

  const goMonths = (delta: number) => {
    const next = parseIso(addMonths(toIso(view.year, view.month, 1), delta))!
    moveView(next.year, next.month, delta > 0 ? 'next' : 'prev')
  }

  const goYears = (delta: number) => moveView(view.year + delta, view.month, delta > 0 ? 'next' : 'prev')

  const focusDay = (iso: string) => {
    const target = clampIso(iso, min, max)
    const parts = parseIso(target)!
    const dir: Direction =
      parts.year * 12 + parts.month > view.year * 12 + view.month
        ? 'next'
        : parts.year * 12 + parts.month < view.year * 12 + view.month
          ? 'prev'
          : null
    setFocusedIso(target)
    setView({ year: parts.year, month: parts.month })
    setDirection(dir)
    focusIntent.current = true
  }

  const grid = useMemo(() => monthGrid(view.year, view.month), [view.year, view.month])

  // Roving tabindex: the focused day if visible, else the first enabled day of the month.
  const tabIso = useMemo(() => {
    const inView = focusedIso && parseIso(focusedIso)?.month === view.month && parseIso(focusedIso)?.year === view.year
    if (inView && !isOutOfRange(focusedIso, min, max)) {
      return focusedIso
    }
    return grid.flat().find((iso) => iso && !isOutOfRange(iso, min, max)) ?? null
  }, [focusedIso, view, grid, min, max])

  useEffect(() => {
    if (!isOpen || !focusIntent.current) {
      return
    }
    focusIntent.current = false
    const selector = mode === 'days' ? `[data-iso="${tabIso}"]` : `[data-month="${view.month}"]`
    panelRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  })

  useEffect(() => {
    if (isOpen) {
      panelRef.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [isOpen])

  const pick = (iso: string) => {
    onChange(iso)
    close(true)
  }

  const onGridKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const iso = (event.target as HTMLElement).dataset.iso
    if (!iso) {
      return
    }
    const index = weekdayIndex(iso)
    const shift = event.shiftKey
    let next: string | null = null
    switch (event.key) {
      case 'ArrowLeft': next = addDays(iso, -1); break
      case 'ArrowRight': next = addDays(iso, 1); break
      case 'ArrowUp': next = addDays(iso, -7); break
      case 'ArrowDown': next = addDays(iso, 7); break
      case 'Home': next = addDays(iso, -index); break
      case 'End': next = addDays(iso, 6 - index); break
      case 'PageUp': next = shift ? addYears(iso, -1) : addMonths(iso, -1); break
      case 'PageDown': next = shift ? addYears(iso, 1) : addMonths(iso, 1); break
    }
    if (next) {
      event.preventDefault()
      focusDay(next)
    }
  }

  // Tab cycles inside the panel; stopping the event keeps the Modal's own trap out of the way.
  const onPanelKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) {
      return
    }
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.tabIndex >= 0,
    )
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      event.stopPropagation()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      event.stopPropagation()
      first.focus()
    }
  }

  const toggleMode = () => {
    setMode((current) => (current === 'days' ? 'months' : 'days'))
    setDirection(null)
    focusIntent.current = true
  }

  const pickMonth = (month: number) => {
    const day = Math.min(parseIso(focusedIso)?.day ?? 1, daysInMonth(view.year, month))
    const target = clampIso(toIso(view.year, month, day), min, max)
    const parts = parseIso(target)!
    setView({ year: parts.year, month: parts.month })
    setFocusedIso(target)
    setMode('days')
    setDirection(null)
    focusIntent.current = true
  }

  const cells: (CalendarCell | null)[][] = grid.map((row) =>
    row.map((iso) => {
      if (!iso) {
        return null
      }
      const parts = parseIso(iso)!
      return {
        iso,
        day: parts.day,
        label: `${parts.day} de ${es.months[parts.month - 1].toLowerCase()} de ${parts.year}`,
        disabled: isOutOfRange(iso, min, max),
        selected: iso === value,
        isToday: iso === today,
        isTabbable: iso === tabIso,
      }
    }),
  )

  const months: MonthCell[] = es.monthsAbbr.map((name, index) => ({
    month: index + 1,
    label: name,
    fullLabel: es.months[index],
    disabled: isMonthOutOfRange(view.year, index + 1, min, max),
    selected: parseIso(value)?.year === view.year && parseIso(value)?.month === index + 1,
  }))

  const isMonthsMode = mode === 'months'
  const prevTarget = parseIso(addMonths(toIso(view.year, view.month, 1), -1))!
  const nextTarget = parseIso(addMonths(toIso(view.year, view.month, 1), 1))!
  const prevDisabled = isMonthsMode
    ? isYearOutOfRange(view.year - 1, min, max)
    : isMonthOutOfRange(prevTarget.year, prevTarget.month, min, max)
  const nextDisabled = isMonthsMode
    ? isYearOutOfRange(view.year + 1, min, max)
    : isMonthOutOfRange(nextTarget.year, nextTarget.month, min, max)

  return (
    <DatePicker
      label={label}
      labelId={labelId}
      panelId={panelId}
      errorId={errorId}
      titleId={titleId}
      displayValue={value && parseIso(value) ? formatDisplay(value) : ''}
      placeholder={es.datePlaceholder}
      error={error}
      shakeKey={shakeKey}
      isOpen={isOpen}
      isMonthsMode={isMonthsMode}
      headerLabel={isMonthsMode ? String(view.year) : `${es.months[view.month - 1]} ${view.year}`}
      direction={direction}
      animationKey={`${mode}-${view.year}-${view.month}`}
      cells={cells}
      months={months}
      hasValue={Boolean(value)}
      todayDisabled={isOutOfRange(today, min, max)}
      prevDisabled={prevDisabled}
      nextDisabled={nextDisabled}
      prevLabel={isMonthsMode ? es.datePickerPrevYear : es.datePickerPrevMonth}
      nextLabel={isMonthsMode ? es.datePickerNextYear : es.datePickerNextMonth}
      rootRef={rootRef}
      panelRef={panelRef}
      triggerRef={setTriggerRef}
      onToggle={() => (isOpen ? close(false) : open())}
      onPanelKeyDown={onPanelKeyDown}
      onGridKeyDown={onGridKeyDown}
      onToggleMode={toggleMode}
      onPrev={() => (isMonthsMode ? goYears(-1) : goMonths(-1))}
      onNext={() => (isMonthsMode ? goYears(1) : goMonths(1))}
      onPickDay={pick}
      onPickMonth={pickMonth}
      onToday={() => pick(today)}
      onClear={() => pick('')}
    />
  )
}
