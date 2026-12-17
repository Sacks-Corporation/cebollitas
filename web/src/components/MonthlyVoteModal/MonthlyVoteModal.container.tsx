import { useId, useState } from 'react'

import { es } from '../../i18n/es'
import { useToast } from '../../contexts/ToastContext'
import { useCastVote } from '../../hooks/useVotes'
import { useModalClose } from '../../hooks/useModalClose'
import type { Event } from '../../types'
import { MonthlyVoteModal, type ScoreField, type ScoreKey } from './MonthlyVoteModal'

export type MonthlyVoteModalContainerProps = {
  event: Event
  onClose: () => void
}

const MIN_SCORE = 1
const MAX_SCORE = 10
const INITIAL_SCORES: Record<ScoreKey, number> = { fun: 5, cost: 5, originality: 5 }

const LABELS: Record<ScoreKey, string> = {
  fun: es.voteFieldFun,
  cost: es.voteFieldCost,
  originality: es.voteFieldOriginality,
}

/** Owns the three scores and the vote mutation; the parent only decides when it is mounted. */
export function MonthlyVoteModalContainer({ event, onClose }: MonthlyVoteModalContainerProps) {
  const titleId = useId()
  const { showToast } = useToast()
  const castVote = useCastVote()
  const [scores, setScores] = useState(INITIAL_SCORES)
  const { isClosing, requestClose } = useModalClose(onClose)
  const isPending = castVote.isPending

  const fields: ScoreField[] = (Object.keys(LABELS) as ScoreKey[]).map((key) => ({
    key,
    label: LABELS[key],
    value: scores[key],
    valueLabel: es.voteScoreOutOf.replace('{value}', String(scores[key])),
    // Same 0-100 scale the native range maps its thumb center to.
    percent: ((scores[key] - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100,
  }))

  const handleRequestClose = () => {
    if (!isPending) {
      requestClose()
    }
  }

  const handleSubmit = async () => {
    if (isPending || isClosing) {
      return
    }
    try {
      await castVote.mutateAsync({ eventId: event.id, ...scores })
    } catch {
      // Stay open with the scores so the user can retry.
      showToast(es.voteSaveError, 'error')
      return
    }
    showToast(es.voteSavedSuccess, 'success')
    requestClose()
  }

  return (
    <MonthlyVoteModal
      titleId={titleId}
      eventTitle={event.title}
      fields={fields}
      min={MIN_SCORE}
      max={MAX_SCORE}
      isClosing={isClosing}
      isPending={isPending}
      onChange={(key, value) => setScores((prev) => ({ ...prev, [key]: value }))}
      onSubmit={handleSubmit}
      onRequestClose={handleRequestClose}
    />
  )
}
