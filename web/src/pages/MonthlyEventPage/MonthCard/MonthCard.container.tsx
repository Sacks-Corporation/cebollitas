import { es } from '../../../i18n/es'
import { AVATAR_STYLES, NEUTRAL_AVATAR_STYLE, avatarTone, initialsOf, type AvatarMember } from '../../../lib/avatars'
import { formatAverage, formatMoney, formatPeriod } from '../../../lib/format'
import { monthsOf } from '../../../lib/organizers'
import { resolveApiUrl } from '../../../services/api'
import type { Event, MonthlyEventCard } from '../../../types'
import { MonthCard } from './MonthCard'

export type AssignedOrganizer = {
  name: string
  /** Set when the name matches a user. */
  member?: AvatarMember
}

export type MonthCardContainerProps = {
  card: MonthlyEventCard
  index: number
  /** Empty when nobody is assigned. */
  organizers: AssignedOrganizer[]
  isCurrentMonth: boolean
  /** Assigned organizer of the current period without an event yet. */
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
  organizers,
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
  const months = monthsOf(card)
  const isBimester = months.length > 1
  const monthLabel = formatPeriod(months)
  // Unassigned cards still show one placeholder person.
  const people: AssignedOrganizer[] = organizers.length ? organizers : [{ name: es.monthUnassigned }]

  return (
    <MonthCard
      index={index}
      monthLabel={monthLabel}
      isCurrentMonth={isCurrentMonth}
      imageSrc={event?.imageUrl ? resolveApiUrl(event.imageUrl) : null}
      imagePosition={event?.imagePosition ?? DEFAULT_POSITION}
      imageAlt={event?.title ?? ''}
      isBimester={isBimester}
      // Bimesters rotate by position: their first months are all odd and would repeat tones.
      placeholderToneClass={AVATAR_STYLES[avatarTone(isBimester ? index : card.month - 1)]}
      organizers={people.map(({ name, member }) => ({
        key: name,
        name: member?.displayName ?? name,
        photoUrl: member?.photoUrl ?? null,
        initials: member?.initials ?? initialsOf(name),
        toneClass: member?.toneClass ?? NEUTRAL_AVATAR_STYLE,
      }))}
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
