import { useId } from 'react'

import { es } from '../../../i18n/es'
import { useModalClose } from '../../../hooks/useModalClose'
import { formatDisplay } from '../../../lib/calendar'
import { CEBOLLITAS_WINNER_STYLES } from '../../../lib/cebollitas'
import type { CebollitasMatch } from '../../../types'
import { CebollitasMatchDetailModal } from './CebollitasMatchDetailModal'

export type CebollitasMatchDetailModalContainerProps = {
  match: CebollitasMatch
  onClose: () => void
}

export function CebollitasMatchDetailModalContainer({ match, onClose }: CebollitasMatchDetailModalContainerProps) {
  const titleId = useId()
  const { isClosing, requestClose } = useModalClose(onClose)
  const winner = CEBOLLITAS_WINNER_STYLES[match.winner]

  return (
    <CebollitasMatchDetailModal
      titleId={titleId}
      isClosing={isClosing}
      onRequestClose={requestClose}
      match={match}
      dateLabel={formatDisplay(match.date)}
      winnerLabel={winner.label}
      winnerClass={winner.chip}
      canchaLabel={es.canchaOption.replace('{n}', String(match.cancha))}
    />
  )
}
