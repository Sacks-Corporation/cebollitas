import { useId, useMemo, useRef, useState } from 'react'

import { useDismiss } from '../../hooks/useDismiss'
import { useListbox } from '../../hooks/useListbox'
import { buildMemberMap, memberFor, type AvatarMember } from '../../lib/avatars'
import type { User } from '../../types'
import { UserSelect, type UserSelectOption } from './UserSelect'

export type UserSelectContainerProps = {
  label: string
  users: User[]
  /** Selected user id, or '' for none. */
  value: string
  onChange: (userId: string) => void
  /** Text of the "no user" option. */
  noneLabel: string
  /** Avatar data to reuse (e.g. the one the page already shows); built from `users` when absent. */
  members?: Map<string, AvatarMember>
}

export function UserSelectContainer({ label, users, value, onChange, noneLabel, members: providedMembers }: UserSelectContainerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { panelRef, onKeyDown } = useListbox(isOpen)
  const labelId = useId()
  const listId = useId()

  useDismiss(rootRef, isOpen, (reason) => {
    setIsOpen(false)
    if (reason === 'escape') {
      triggerRef.current?.focus()
    }
  })

  const options: UserSelectOption[] = useMemo(() => {
    const members = providedMembers ?? buildMemberMap(users)
    return [
      { value: '', label: noneLabel, initials: '–', toneClass: 'bg-app-surface-muted text-ink-disabled' },
      ...users.map((user) => {
        const member = memberFor(members, user.id, user.name, user.nickname, user.photoId)
        return { value: user.id, label: member.displayName, initials: member.initials, toneClass: member.toneClass, photoUrl: member.photoUrl }
      }),
    ]
  }, [users, noneLabel, providedMembers])

  const selected = options.find((option) => option.value === value) ?? options[0]

  return (
    <UserSelect
      label={label}
      labelId={labelId}
      listId={listId}
      options={options}
      selected={selected}
      hasValue={selected.value !== ''}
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
      onPick={(optionValue) => {
        onChange(optionValue)
        setIsOpen(false)
        triggerRef.current?.focus()
      }}
    />
  )
}
