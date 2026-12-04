import { useId, useRef, useState } from 'react'

import { useDismiss } from '../../hooks/useDismiss'
import { useListbox } from '../../hooks/useListbox'
import { FilterSelect, type FilterOption } from './FilterSelect'

export type { FilterOption }

export type FilterSelectContainerProps = {
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

/**
 * Pill filter with a dropdown. The first option is the "no filter" one.
 * On mobile the panel spans the width of the nearest positioned ancestor,
 * so the filter row must be `relative`.
 */
export function FilterSelectContainer({ label, value, options, onChange }: FilterSelectContainerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { panelRef, onKeyDown } = useListbox(isOpen)
  const listId = useId()

  useDismiss(rootRef, isOpen, (reason) => {
    setIsOpen(false)
    if (reason === 'escape') {
      triggerRef.current?.focus()
    }
  })

  const selected = options.find((option) => option.value === value) ?? options[0]

  return (
    <FilterSelect
      label={label}
      listId={listId}
      options={options}
      selected={selected}
      isActive={value !== options[0].value}
      isOpen={isOpen}
      rootRef={rootRef}
      triggerRef={triggerRef}
      panelRef={panelRef}
      onToggle={() => setIsOpen((open) => !open)}
      onKeyDown={(event) => {
        if (event.key === 'Tab') {
          setIsOpen(false)
          return
        }
        onKeyDown(event)
      }}
      onPick={(next) => {
        onChange(next)
        setIsOpen(false)
        triggerRef.current?.focus()
      }}
    />
  )
}
