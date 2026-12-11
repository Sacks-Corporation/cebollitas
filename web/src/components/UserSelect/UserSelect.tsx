import type { KeyboardEvent, RefObject } from 'react'
import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'

import { Avatar } from '../Avatar'

export type UserSelectOption = {
  value: string
  label: string
  initials: string
  toneClass: string
  photoUrl?: string | null
}

export type UserSelectProps = {
  label: string
  labelId: string
  listId: string
  options: UserSelectOption[]
  selected: UserSelectOption
  hasValue: boolean
  isOpen: boolean
  rootRef: RefObject<HTMLDivElement | null>
  triggerRef: RefObject<HTMLButtonElement | null>
  panelRef: RefObject<HTMLDivElement | null>
  onToggle: () => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onPick: (value: string) => void
}

/** Field-looking dropdown whose options carry an avatar. The panel overlays the content below. */
export function UserSelect({
  label,
  labelId,
  listId,
  options,
  selected,
  hasValue,
  isOpen,
  rootRef,
  triggerRef,
  panelRef,
  onToggle,
  onKeyDown,
  onPick,
}: UserSelectProps) {
  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-labelledby={`${labelId} ${labelId}-value`}
        onClick={onToggle}
        className={clsx(
          'flex h-14 w-full items-center justify-between rounded-2xl border-[1.5px] bg-app-surface pl-4 pr-3.5 text-left text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200',
          isOpen
            ? 'border-primary-400 shadow-[0_0_0_4px_rgba(127,174,220,.2)]'
            : 'border-app-field focus-visible:border-primary-400 focus-visible:shadow-[0_0_0_4px_rgba(127,174,220,.2)]',
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {hasValue ? <Avatar initials={selected.initials} toneClass={selected.toneClass} imageUrl={selected.photoUrl} size={28} /> : null}
          <span id={`${labelId}-value`} className="truncate">
            {selected.label}
          </span>
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={clsx('shrink-0 text-ink-disabled transition-transform duration-[250ms]', isOpen && 'rotate-180')}
        />
      </button>
      <span
        id={labelId}
        className={clsx(
          'pointer-events-none absolute -top-[9px] left-3 bg-app-surface px-1.5 text-xs font-semibold',
          isOpen ? 'text-primary-500' : 'text-ink-disabled',
        )}
      >
        {label}
      </span>

      {isOpen ? (
        <div
          ref={panelRef}
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          onKeyDown={onKeyDown}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-[5] flex max-h-60 animate-dropdown-pop flex-col gap-0.5 overflow-auto rounded-[18px] border border-app-border-soft bg-app-surface p-1.5 shadow-pop-lg"
        >
          {options.map((option) => {
            const isSelected = option.value === selected.value
            return (
              <button
                key={option.value || 'none'}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onPick(option.value)}
                className={clsx(
                  'flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-ink outline-none transition-colors duration-200 hover:bg-app-hover focus-visible:bg-app-hover focus-visible:ring-2 focus-visible:ring-primary-400',
                  isSelected ? 'bg-primary-50 font-semibold' : 'font-normal',
                )}
              >
                <Avatar initials={option.initials} toneClass={option.toneClass} imageUrl={option.photoUrl} size={26} />
                {option.label}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
