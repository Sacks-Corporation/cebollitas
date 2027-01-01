import { useId, useMemo } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useEventDetail } from '../../hooks/useEvents'
import { useModalClose } from '../../hooks/useModalClose'
import { useMyVote } from '../../hooks/useVotes'
import { buildMemberMap, memberFor } from '../../lib/avatars'
import { formatAverage, formatLongDate, formatMoney, formatNames, organizerLabel } from '../../lib/format'
import { organizersOf } from '../../lib/organizers'
import { canVoteEvent } from '../../lib/votes'
import { resolveApiUrl } from '../../services/api'
import type { Event, User } from '../../types'
import { MonthlyEventDetailModal, type MonthlyDetailView, type MyVoteView } from './MonthlyEventDetailModal'

export type MonthlyEventDetailModalContainerProps = {
  event: Event
  users: User[]
  onClose: () => void
  /** Called with the event when the user taps "Rankear"; the parent swaps this modal for the vote one. */
  onVote: (event: Event) => void
}

const DEFAULT_POSITION = '50% 50%'

export function MonthlyEventDetailModalContainer({ event, users, onClose, onVote }: MonthlyEventDetailModalContainerProps) {
  const titleId = useId()
  const { user } = useAuth()
  const { data: detail, isLoading } = useEventDetail(event.id)
  const myVote = useMyVote(event.id)
  const { isClosing, requestClose } = useModalClose(onClose)
  const members = useMemo(() => buildMemberMap(users), [users])

  let view: MonthlyDetailView | null = null
  if (detail) {
    const displayAverage = detail.generalAverage ?? detail.voteAverage ?? null
    const organizers = organizersOf(detail)
    const organizerIds = new Set(organizers.map((organizer) => organizer.id))
    const organizerNames = organizers.map((ref) => memberFor(members, ref.id, ref.name, ref.nickname).displayName)
    const eligibleVoters = detail.attendees.filter((attendee) => !organizerIds.has(attendee.id)).length
    view = {
      title: detail.title,
      description: detail.description,
      imageSrc: detail.imageUrl ? resolveApiUrl(detail.imageUrl) : null,
      imagePosition: detail.imagePosition ?? DEFAULT_POSITION,
      badgeLabel: es.eventTypeMonthly,
      info: [
        { label: es.date, value: formatLongDate(detail.date) },
        { label: organizerLabel(organizerNames.length), value: organizerNames.length ? formatNames(organizerNames) : es.noOrganizer },
        { label: es.location, value: detail.location || es.noValue },
        { label: es.amount, value: detail.amount ? formatMoney(detail.amount) : es.noValue },
      ],
      averageText: displayAverage === null ? es.noValue : formatAverage(displayAverage),
      votersText: es.votersCount.replace('{count}', String(detail.voteCount)).replace('{total}', String(eligibleVoters)),
      people: detail.attendees.map((attendee) => memberFor(members, attendee.id, attendee.name, attendee.nickname, attendee.photoId)),
    }
  }

  let vote: MyVoteView
  if (myVote.isError) {
    vote = { status: 'error', scores: [], averageText: '' }
  } else if (!myVote.isSuccess) {
    vote = { status: 'loading', scores: [], averageText: '' }
  } else if (myVote.data) {
    const { fun, cost, originality } = myVote.data
    vote = {
      status: 'voted',
      scores: [
        { label: es.voteFieldFun, value: fun },
        { label: es.voteFieldCost, value: cost },
        { label: es.voteFieldOriginality, value: originality },
      ],
      averageText: formatAverage((fun + cost + originality) / 3),
    }
  } else {
    vote = { status: 'none', scores: [], averageText: '' }
  }

  // Only offer the vote once we know it has not been cast (the query is still loading or failed otherwise).
  const canVote = canVoteEvent(event, user?.id) && vote.status === 'none'

  return (
    <MonthlyEventDetailModal
      titleId={titleId}
      isLoading={isLoading}
      view={view}
      vote={vote}
      canVote={canVote}
      isClosing={isClosing}
      onRequestClose={requestClose}
      onVote={() => onVote(event)}
    />
  )
}
