import { useId, useMemo } from 'react'

import { es } from '../../i18n/es'
import { buildMemberMap } from '../../lib/avatars'
import type { User } from '../../types'
import { AttendeePicker } from './AttendeePicker'

export type AttendeePickerContainerProps = {
  users: User[]
  /** Selected user ids. */
  value: string[]
  onChange: (userIds: string[]) => void
  /** Minimum to reach before the counter turns green. */
  min: number
  error?: string
  /** Changes on every failed submit to replay the shake. */
  shakeKey?: number
}

export function AttendeePickerContainer({ users, value, onChange, min, error, shakeKey = 0 }: AttendeePickerContainerProps) {
  const labelId = useId()
  const errorId = useId()

  const people = useMemo(() => {
    const members = buildMemberMap(users)
    return users.map((user) => members.get(user.id)!)
  }, [users])

  const template = value.length === 1 ? es.attendeesSelectedOne : es.attendeesSelected
  const countLabel = template.replace('{count}', String(value.length)).replace('{min}', String(min))

  return (
    <AttendeePicker
      label={es.attendees}
      labelId={labelId}
      errorId={errorId}
      people={people}
      selectedIds={value}
      countLabel={countLabel}
      isMinReached={value.length >= min}
      error={error}
      shakeKey={shakeKey}
      onToggle={(id) => onChange(value.includes(id) ? value.filter((current) => current !== id) : [...value, id])}
    />
  )
}
