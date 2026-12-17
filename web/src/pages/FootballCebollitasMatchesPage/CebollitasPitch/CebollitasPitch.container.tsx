import { useMemo } from 'react'

import { es } from '../../../i18n/es'
import { isFigura, pitchSpots, playerInitials } from '../../../lib/cebollitas'
import type { CebollitasMatch } from '../../../types'
import { CebollitasPitch, type PitchPlayer } from './CebollitasPitch'

export type CebollitasPitchContainerProps = {
  match: CebollitasMatch
}

const BASE_DELAY_MS = 150
const STEP_MS = 40

export function CebollitasPitchContainer({ match }: CebollitasPitchContainerProps) {
  const { team1, team2, figura, winner } = match

  const players = useMemo<PitchPlayer[]>(() => {
    const build = (team: 1 | 2): PitchPlayer[] => {
      const data = team === 1 ? team1 : team2
      return pitchSpots(data.formation, team === 1 ? 'left' : 'right').flatMap((spot) => {
        const name = data.players[spot.index]
        if (!name) {
          return []
        }
        return [
          {
            key: `t${team}-${spot.index}`,
            name,
            initials: playerInitials(name),
            left: spot.left,
            top: spot.top,
            team,
            isFigura: isFigura(name, figura),
            delayMs: 0,
          },
        ]
      })
    }
    return [...build(1), ...build(2)].map((player, i) => ({ ...player, delayMs: BASE_DELAY_MS + i * STEP_MS }))
  }, [team1, team2, figura])

  return (
    <CebollitasPitch
      team1={{ text: `${es.team1} · ${team1.formation}`, isWinner: winner === 'team1' }}
      team2={{ text: `${es.team2} · ${team2.formation}`, isWinner: winner === 'team2' }}
      players={players}
    />
  )
}
