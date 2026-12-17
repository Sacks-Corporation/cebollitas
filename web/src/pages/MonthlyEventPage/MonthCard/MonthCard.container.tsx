import { es } from '../../../i18n/es'
import { AVATAR_STYLES, NEUTRAL_AVATAR_STYLE, avatarTone, initialsOf, type AvatarMember } from '../../../lib/avatars'
import { formatAverage, formatMoney } from '../../../lib/format'
import { resolveApiUrl } from '../../../services/api'
import type { Event, MonthlyEventCard } from '../../../types'
import { MonthCard } from './MonthCard'

export type MonthCardContainerProps = {
  card: MonthlyEventCard
  index: number
  /** The user assigned as organizer, when the card's organizer name matches a user. */
  organizer?: AvatarMember
  isCurrentMonth: boolean
  /** Assigned organizer of the current month without an event yet. */
  showOrganizeNotice: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  canVote: boolean
  onOpen: (event: Event) => void
  onCreate: (card: MonthlyEventCard) => void
  onEdit: (card: MonthlyEventCard) => void
  onDelete: (event: Event) => void
  onVote: (event: Event) => void
}

const DEFAULT_POSITION = '50% 50%'

export function MonthCardContainer({
  card,
  index,
  organizer,
  isCurrentMonth,
  showOrganizeNotice,
  canCreate,
  canEdit,
  canDelete,
  canVote,
  onOpen,
  onCreate,
  onEdit,
  onDelete,
  onVote,
}: MonthCardContainerProps) {
  const { event } = card
  const monthLabel = es.months[card.month - 1] ?? ''

  return (
    <MonthCard
      index={index}
      monthLabel={monthLabel}
      isCurrentMonth={isCurrentMonth}
      imageSrc={event?.imageUrl ? resolveApiUrl(event.imageUrl) : null}
      imagePosition={event?.imagePosition ?? DEFAULT_POSITION}
      imageAlt={event?.title ?? ''}
      placeholderToneClass={AVATAR_STYLES[avatarTone(card.month - 1)]}
      organizerName={organizer?.displayName ?? card.organizerName}
      organizerPhotoUrl={organizer?.photoUrl ?? null}
      organizerInitials={organizer?.initials ?? initialsOf(card.organizerName)}
      organizerToneClass={organizer?.toneClass ?? NEUTRAL_AVATAR_STYLE}
      eventTitle={event?.title ?? null}
      location={event?.location || null}
      amountText={event?.amount ? formatMoney(event.amount) : null}
      averageText={typeof card.generalAverage === 'number' ? formatAverage(card.generalAverage) : null}
      showOrganizeNotice={showOrganizeNotice}
      canCreate={canCreate}
      canEdit={canEdit}
      canDelete={canDelete}
      canVote={canVote}
      editLabel={`${es.editMonthlyEvent}: ${event?.title ?? monthLabel}`}
      deleteLabel={`${es.deleteAction}: ${event?.title ?? monthLabel}`}
      createLabel={`${es.createMonthlyEvent}: ${monthLabel}`}
      voteLabel={`${es.rankMonthlyEvent}: ${event?.title ?? monthLabel}`}
      onOpen={() => event && onOpen(event)}
      onCreate={() => onCreate(card)}
      onEdit={() => onEdit(card)}
      onDelete={() => event && onDelete(event)}
      onVote={() => event && onVote(event)}
    />
  )
}
