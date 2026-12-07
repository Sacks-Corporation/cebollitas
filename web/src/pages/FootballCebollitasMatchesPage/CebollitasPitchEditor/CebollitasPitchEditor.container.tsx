import type { UseFormRegisterReturn } from 'react-hook-form'

import { es } from '../../../i18n/es'
import { CANCHA_FORMATIONS, formationSlots } from '../../../lib/cebollitas'
import type { Cancha } from '../../../types'
import { CebollitasPitchEditor, type EditorTeam } from './CebollitasPitchEditor'

export type EditorTeamKey = 'team1' | 'team2'

export type CebollitasPitchEditorContainerProps = {
  cancha: Cancha
  team1Formation: string
  team2Formation: string
  /** Registers the input of one player (flat index, goalkeeper first). */
  fieldFor: (team: EditorTeamKey, index: number) => UseFormRegisterReturn
  hasError: (team: EditorTeamKey, index: number) => boolean
  onFormationChange: (team: EditorTeamKey, formation: string) => void
  errorId: string
  errorMessage?: string
  shakeKey: number
}

export function CebollitasPitchEditorContainer({
  cancha,
  team1Formation,
  team2Formation,
  fieldFor,
  hasError,
  onFormationChange,
  errorId,
  errorMessage,
  shakeKey,
}: CebollitasPitchEditorContainerProps) {
  const options = CANCHA_FORMATIONS[cancha]

  const buildTeam = (key: EditorTeamKey, formation: string, label: string): EditorTeam => {
    const rows = formationSlots(formation).map((row) =>
      row.map((index) => ({
        index,
        label: es.cebollitasPlayerLabel.replace('{n}', String(index + 1)).replace('{team}', label),
        field: fieldFor(key, index),
        hasError: hasError(key, index),
      })),
    )
    return {
      id: key,
      label,
      formation,
      formationLabel: es.cebollitasFormationLabel.replace('{team}', label),
      options,
      // Team 2 attacks upward, so its goalkeeper sits at the bottom edge.
      rows: key === 'team1' ? rows : [...rows].reverse(),
      onFormationChange: (value) => onFormationChange(key, value),
    }
  }

  return (
    <CebollitasPitchEditor
      team1={buildTeam('team1', team1Formation, es.team1)}
      team2={buildTeam('team2', team2Formation, es.team2)}
      errorId={errorId}
      errorMessage={errorMessage}
      shakeKey={shakeKey}
    />
  )
}
