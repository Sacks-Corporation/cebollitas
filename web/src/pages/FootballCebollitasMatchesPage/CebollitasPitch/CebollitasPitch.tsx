import clsx from 'clsx'
import { Star, Trophy } from 'lucide-react'

import { es } from '../../../i18n/es'
import { PitchField } from '../PitchField'

export type PitchPlayer = {
  key: string
  name: string
  initials: string
  /** Position over the pitch, in %. */
  left: number
  top: number
  team: 1 | 2
  isFigura: boolean
  /** Entrance delay of the chip, so the lineup pops in one player after another. */
  delayMs: number
}

export type PitchTeamLabel = { text: string; isWinner: boolean }

export type CebollitasPitchProps = {
  team1: PitchTeamLabel
  team2: PitchTeamLabel
  players: PitchPlayer[]
}

const TEAM_CHIP = {
  1: 'bg-pitch-team1-bg text-pitch-team1-ink',
  2: 'bg-pitch-team2-bg text-pitch-team2-ink',
} as const

function TeamLabel({ label, className }: { label: PitchTeamLabel; className: string }) {
  return (
    <span className={clsx('inline-flex min-w-0 items-center gap-1.5 text-[13px] font-bold', className)}>
      <span className="truncate">{label.text}</span>
      {label.isWinner ? (
        <>
          <Trophy size={14} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-success" />
          <span className="sr-only">{es.winner}</span>
        </>
      ) : null}
    </span>
  )
}

export function CebollitasPitch({ team1, team2, players }: CebollitasPitchProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <TeamLabel label={team1} className="text-event-regular-ink" />
        <TeamLabel label={team2} className="justify-end text-event-monthly-ink" />
      </div>

      <PitchField orientation="horizontal" label={es.cebollitasDetailPitchLabel} className="aspect-[4/3] sm:aspect-[16/9]">
        <div className="absolute inset-x-[5%] inset-y-[6%] sm:inset-x-0">
          {players.map((player) => (
            <div
              key={player.key}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${player.left}%`, top: `${player.top}%` }}
            >
              <div
                className="animate-chip-pop flex flex-col items-center gap-0.5"
                style={{ animationDelay: `${player.delayMs}ms` }}
              >
                <span
                  className={clsx(
                    'relative grid h-7 w-7 place-items-center rounded-full border-2 border-app-surface text-[10px] font-bold shadow-chip sm:h-9 sm:w-9 sm:border-[2.5px] sm:text-xs',
                    TEAM_CHIP[player.team],
                  )}
                >
                  {player.initials}
                  {player.isFigura ? (
                    <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full border-2 border-app-surface bg-podium-gold-bg sm:h-[18px] sm:w-[18px]">
                      <Star size={10} className="fill-pitch-star stroke-pitch-star" aria-hidden="true" />
                      <span className="sr-only">{es.figura}</span>
                    </span>
                  ) : null}
                </span>
                <span className="max-w-[46px] truncate rounded-full bg-app-surface/90 px-1.5 text-[9.5px] font-semibold leading-[1.45] text-ink sm:max-w-[88px] sm:px-[7px] sm:text-[11px]">
                  {player.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </PitchField>
    </div>
  )
}
