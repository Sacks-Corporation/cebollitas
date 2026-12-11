import clsx from 'clsx'
import { Check } from 'lucide-react'

import type { AvatarMember } from '../../lib/avatars'
import { Avatar } from '../Avatar'

export type AttendeePickerProps = {
  label: string
  labelId: string
  errorId: string
  people: AvatarMember[]
  selectedIds: string[]
  countLabel: string
  isMinReached: boolean
  error?: string
  shakeKey: number
  onToggle: (userId: string) => void
}

/** Toggle chips with avatar (becomes a check when selected) and a counter pill that turns green at the minimum. */
export function AttendeePicker({
  label,
  labelId,
  errorId,
  people,
  selectedIds,
  countLabel,
  isMinReached,
  error,
  shakeKey,
  onToggle,
}: AttendeePickerProps) {
  const shake = error ? (shakeKey % 2 === 0 ? 'animate-shake-a' : 'animate-shake-b') : ''

  return (
    <div role="group" aria-labelledby={labelId} aria-describedby={error ? errorId : undefined} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span id={labelId} className="text-[13px] font-semibold text-ink-secondary">
          {label}
        </span>
        <span
          aria-live="polite"
          className={clsx(
            'flex h-[26px] items-center rounded-full px-2.5 text-xs font-semibold transition-all duration-300',
            isMinReached ? 'bg-success-bg text-success' : 'bg-app-chip text-ink-label',
          )}
        >
          {countLabel}
        </span>
      </div>

      <div className={clsx('flex flex-wrap gap-2', shake)}>
        {people.map((person) => {
          const isOn = selectedIds.includes(person.id)
          return (
            <button
              key={person.id}
              type="button"
              aria-pressed={isOn}
              onClick={() => onToggle(person.id)}
              className={clsx(
                'flex h-10 items-center gap-2 rounded-full border-[1.5px] pl-1 pr-3.5 text-[13.5px] font-medium text-ink outline-none transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:border-app-border-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 active:scale-95 sm:h-[38px]',
                isOn ? 'border-primary-400 bg-primary-50' : 'border-app-pill bg-app-surface',
              )}
            >
              <Avatar
                initials={person.initials}
                imageUrl={isOn ? null : person.photoUrl}
                toneClass={isOn ? 'bg-primary-400 text-app-surface' : person.toneClass}
                className="transition-all duration-[250ms]"
              >
                {isOn ? <Check size={14} strokeWidth={3} /> : null}
              </Avatar>
              {person.displayName}
            </button>
          )
        })}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="animate-fade-in-sm text-[12.5px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
