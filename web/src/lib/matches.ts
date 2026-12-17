import { es } from '../i18n/es'
import type { MatchResult } from '../types'

// Full class names so Tailwind can see them statically.
export const MATCH_RESULT_STYLES: Record<MatchResult, { label: string; chip: string; activeInk: string }> = {
  win: { label: es.matchResultWin, chip: 'bg-success-bg text-success-ink', activeInk: 'text-success-ink' },
  draw: { label: es.matchResultDraw, chip: 'bg-warning-bg text-warning-ink', activeInk: 'text-warning-ink' },
  loss: { label: es.matchResultLoss, chip: 'bg-error-bg text-error-ink', activeInk: 'text-error-ink' },
}

/** Display order: Victoria, Empate, Derrota. */
export const MATCH_RESULTS: MatchResult[] = ['win', 'draw', 'loss']
