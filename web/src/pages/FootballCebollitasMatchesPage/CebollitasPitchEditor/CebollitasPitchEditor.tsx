import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'

import { es } from '../../../i18n/es'
import { PitchField } from '../PitchField'

export type EditorSlot = {
  index: number
  /** Accessible name of the input. */
  label: string
  field: UseFormRegisterReturn
  hasError: boolean
}

export type EditorTeam = {
  id: 'team1' | 'team2'
  label: string
  formation: string
  formationLabel: string
  options: string[]
  /** Rows as laid out on the pitch, top to bottom. */
  rows: EditorSlot[][]
  onFormationChange: (formation: string) => void
}

export type CebollitasPitchEditorProps = {
  team1: EditorTeam
  team2: EditorTeam
  errorId: string
  errorMessage?: string
  shakeKey: number
}

const TEAM_STYLES = {
  team1: { dot: 'bg-primary-400', ink: 'text-event-regular-ink', input: 'border-pitch-team1-bg' },
  team2: { dot: 'bg-event-monthly-accent', ink: 'text-event-monthly-ink', input: 'border-pitch-team2-bg' },
} as const

function TeamHeader({ team }: { team: EditorTeam }) {
  const style = TEAM_STYLES[team.id]
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span
        className={clsx(
          'inline-flex h-7 items-center gap-1.5 rounded-full bg-app-surface/90 px-3 text-[13px] font-bold',
          style.ink,
        )}
      >
        <span aria-hidden="true" className={clsx('h-2.5 w-2.5 rounded-full', style.dot)} />
        {team.label}
      </span>
      <div role="radiogroup" aria-label={team.formationLabel} className="flex flex-wrap gap-1">
        {team.options.map((option) => {
          const isActive = option === team.formation
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => team.onFormationChange(option)}
              className={clsx(
                'h-10 min-w-[44px] rounded-full px-3 text-xs sm:h-7 sm:px-2.5 font-semibold outline-none transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-500',
                isActive
                  ? 'bg-app-surface text-ink shadow-chip'
                  : 'bg-app-surface/40 text-ink-secondary hover:bg-app-surface/70',
              )}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TeamRows({
  team,
  errorId,
  hasMessage,
  shakeKey,
}: {
  team: EditorTeam
  errorId: string
  hasMessage: boolean
  shakeKey: number
}) {
  const style = TEAM_STYLES[team.id]
  return (
    <div className="flex flex-1 flex-col justify-around gap-2">
      {team.rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex items-center justify-around gap-1.5">
          {row.map((slot) => (
            <input
              key={slot.index}
              {...slot.field}
              type="text"
              autoComplete="off"
              maxLength={60}
              placeholder={es.player}
              aria-label={slot.label}
              aria-invalid={slot.hasError}
              aria-describedby={slot.hasError && hasMessage ? errorId : undefined}
              className={clsx(
                'h-10 w-full min-w-0 max-w-[112px] sm:h-8 flex-1 rounded-full border-2 bg-app-surface/95 px-1.5 text-center text-[11px] font-semibold text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-medium placeholder:text-ink-disabled focus:border-primary-500 focus:shadow-[0_0_0_3px_rgb(var(--c-surface)/.55)] sm:px-2 sm:text-xs',
                slot.hasError
                  ? clsx('border-error-border', shakeKey % 2 === 0 ? 'animate-shake-a' : 'animate-shake-b')
                  : style.input,
              )}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CebollitasPitchEditor({ team1, team2, errorId, errorMessage, shakeKey }: CebollitasPitchEditorProps) {
  return (
    <div className="flex flex-col gap-2">
      <PitchField orientation="vertical" label={es.cebollitasPitchLabel} className="min-h-[26rem]">
        <div className="relative flex min-h-[26rem] flex-col gap-3 px-[7%] py-[7%]">
          <TeamHeader team={team1} />
          <TeamRows team={team1} errorId={errorId} hasMessage={Boolean(errorMessage)} shakeKey={shakeKey} />
          <TeamRows team={team2} errorId={errorId} hasMessage={Boolean(errorMessage)} shakeKey={shakeKey} />
          <TeamHeader team={team2} />
        </div>
      </PitchField>
      {errorMessage ? (
        <p id={errorId} role="alert" className="px-1 text-[12.5px] font-medium text-error">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
