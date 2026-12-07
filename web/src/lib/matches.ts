import { es } from '../i18n/es'
import type { MatchResult } from '../types'

// Full class names so Tailwind can see them statically.
export const MATCH_RESULT_STYLES: Record<MatchResult, { label: string; chip: string; activeInk: string }> = {
  win: { label: es.matchResultWin, chip: 'bg-success-bg text-[#245E43]', activeInk: 'text-[#245E43]' },
  draw: { label: es.matchResultDraw, chip: 'bg-warning-bg text-[#7A4F00]', activeInk: 'text-[#7A4F00]' },
  loss: { label: es.matchResultLoss, chip: 'bg-error-bg text-[#8E2F57]', activeInk: 'text-[#8E2F57]' },
}

/** Display order: Victoria, Empate, Derrota. */
export const MATCH_RESULTS: MatchResult[] = ['win', 'draw', 'loss']
