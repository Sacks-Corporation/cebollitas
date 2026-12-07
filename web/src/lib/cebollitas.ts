import { es } from '../i18n/es'
import type { Cancha, CebollitasWinner } from '../types'

// Mirror of the backend CANCHA_FORMATIONS. The numbers are the outfield lines;
// the goalkeeper is always 1 at the back, so 1 + sum(parts) === cancha.
export const CANCHA_FORMATIONS: Record<Cancha, string[]> = {
  5: ['2-2', '1-2-1', '3-1', '1-3'],
  6: ['2-1-2', '2-2-1', '1-2-2', '3-2'],
  7: ['2-3-1', '3-2-1', '2-2-2', '3-3'],
  8: ['3-3-1', '3-2-2', '2-3-2', '4-3'],
  11: ['4-4-2', '4-3-3', '3-5-2', '5-3-2', '4-5-1'],
}

export const CANCHA_OPTIONS: Cancha[] = [5, 6, 7, 8, 11]

// Rows from the back (goalkeeper) to the front: [1, ...outfield lines].
export function formationRows(formation: string): number[] {
  return [1, ...formation.split('-').map((n) => Number(n))]
}

// Split an ordered player list into rows according to the formation.
export function playersByRow(players: string[], formation: string): string[][] {
  const rows = formationRows(formation)
  const out: string[][] = []
  let i = 0
  for (const count of rows) {
    out.push(players.slice(i, i + count))
    i += count
  }
  return out
}

// Rows of flat player indices for a formation (back/GK row first).
export function formationSlots(formation: string): number[][] {
  const rows = formationRows(formation)
  const out: number[][] = []
  let i = 0
  for (const count of rows) {
    const row: number[] = []
    for (let k = 0; k < count; k++) row.push(i++)
    out.push(row)
  }
  return out
}

// Best-effort: a player is the figura if the figura text starts with their name.
export function isFigura(playerName: string, figura: string | null): boolean {
  if (!figura) return false
  const name = playerName.trim().toLowerCase()
  return name.length > 0 && figura.trim().toLowerCase().startsWith(name)
}

// Full class names so Tailwind can see them statically.
export const CEBOLLITAS_WINNER_STYLES: Record<CebollitasWinner, { label: string; chip: string; activeInk: string }> = {
  team1: { label: es.wonTeam1, chip: 'bg-success-bg text-success-ink', activeInk: 'text-success-ink' },
  draw: { label: es.resultDraw, chip: 'bg-warning-bg text-warning-ink', activeInk: 'text-warning-ink' },
  team2: { label: es.wonTeam2, chip: 'bg-success-bg text-success-ink', activeInk: 'text-success-ink' },
}

/** Display order of the winner control: Equipo 1, Empate, Equipo 2. */
export const CEBOLLITAS_WINNERS: CebollitasWinner[] = ['team1', 'draw', 'team2']

export type PitchSpot = { index: number; left: number; top: number }

/**
 * Spots (in % of the pitch) for a team on the horizontal pitch. Team 1 defends the left goal and
 * team 2 is mirrored on the right. `index` is the flat player index (goalkeeper first).
 */
export function pitchSpots(formation: string, side: 'left' | 'right'): PitchSpot[] {
  const lines = formation.split('-').map((n) => Number(n))
  const spots: PitchSpot[] = [{ index: 0, left: side === 'left' ? 5 : 95, top: 50 }]
  let index = 1
  lines.forEach((count, li) => {
    const x = lines.length === 1 ? 27 : 17 + li * (27 / (lines.length - 1))
    for (let j = 0; j < count; j++) {
      spots.push({ index: index++, left: side === 'left' ? x : 100 - x, top: ((j + 1) / (count + 1)) * 100 })
    }
  })
  return spots
}

export function playerInitials(name: string): string {
  return name.trim().slice(0, 2).toUpperCase()
}
