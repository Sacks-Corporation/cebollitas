import type { KeyboardEvent, RefObject } from 'react'
import clsx from 'clsx'
import { Check, ChevronDown } from 'lucide-react'

export type FilterOption = { value: string; label: string }

export type FilterSelectProps = {
  label: string
  listId: string
  options: FilterOption[]
  selected: FilterOption
  isActive: boolean
  isOpen: boolean
  rootRef: RefObject<HTMLDivElement | null>
  triggerRef: RefObject<HTMLButtonElement | null>
  panelRef: RefObject<HTMLDivElement | null>
  onToggle: () => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onPick: (value: string) => void
}

export function FilterSelect({
  label,
  listId,
  options,
  selected,
  isActive,
  isOpen,
  rootRef,
  triggerRef,
  panelRef,
  onToggle,
  onKeyDown,
  onPick,
}: FilterSelectProps) {
  return (
    <div ref={rootRef} className="sm:relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={onToggle}
        className={clsx(
          'flex h-11 items-center gap-2 rounded-full border-[1.5px] pl-4 pr-3 text-sm font-medium text-ink outline-none transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:border-app-border-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
          isOpen
            ? 'border-primary-400 bg-white shadow-[0_0_0_4px_rgba(127,174,220,.18)]'
            : isActive
              ? 'border-[#BCD7F2] bg-[#EEF5FC] shadow-[0_2px_8px_rgba(60,90,130,.05)]'
              : 'border-app-pill bg-white shadow-[0_2px_8px_rgba(60,90,130,.05)]',
        )}
      >
        <span className="text-xs font-medium text-ink-disabled">{label}</span>
        <span className="font-semibold">{selected.label}</span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={clsx('shrink-0 transition-transform duration-[250ms]', isOpen && 'rotate-180')}
        />
      </button>

      {isOpen ? (
        <div
          ref={panelRef}
          id={listId}
          role="listbox"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="absolute inset-x-0 top-[calc(100%+8px)] z-10 flex max-h-[300px] origin-top-left animate-dropdown-pop flex-col gap-0.5 overflow-auto rounded-[20px] border border-app-border-soft bg-white p-1.5 shadow-[0_18px_40px_rgba(60,90,130,.16)] sm:inset-x-auto sm:left-0 sm:min-w-[230px]"
        >
          {options.map((option) => {
            const isSelected = option.value === selected.value
            return (
              <button
                key={option.value || 'all'}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onPick(option.value)}
                className={clsx(
                  'flex min-h-10 items-center justify-between gap-2.5 rounded-[14px] px-3 py-2.5 text-left text-sm text-ink outline-none transition-colors duration-200 hover:bg-[#F0F5FB] focus-visible:bg-[#F0F5FB] focus-visible:ring-2 focus-visible:ring-primary-400',
                  isSelected ? 'bg-primary-50 font-semibold' : 'font-normal',
                )}
              >
                {option.label}
                {isSelected ? <Check size={16} strokeWidth={2.6} aria-hidden="true" className="shrink-0 text-primary-500" /> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
