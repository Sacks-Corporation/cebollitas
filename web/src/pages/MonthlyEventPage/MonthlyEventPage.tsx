import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import type { Event, MonthlyEventCard } from '../../types'
import { PageSpinner } from '../../components/Spinner'
import { MonthCard } from './MonthCard'

export type MonthItem = {
  card: MonthlyEventCard
  /** Assigned organizer when the card's organizer name matches a user. */
  organizer?: AvatarMember
  isCurrentMonth: boolean
  showOrganizeNotice: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  canVote: boolean
}

export type MonthlyEventPageProps = {
  isLoading: boolean
  items: MonthItem[]
  onOpen: (event: Event) => void
  onCreate: (card: MonthlyEventCard) => void
  onEdit: (card: MonthlyEventCard) => void
  onDelete: (event: Event) => void
  onVote: (event: Event) => void
}

export function MonthlyEventPage({ isLoading, items, onOpen, onCreate, onEdit, onDelete, onVote }: MonthlyEventPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="animate-fade-up font-display text-[36px] font-semibold tracking-[-.02em] text-ink dark:text-white">
        {es.monthlyEvent}
      </h2>

      {isLoading ? (
        <PageSpinner />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {items.map((item, index) => (
            <MonthCard
              key={item.card.month}
              index={index}
              onOpen={onOpen}
              onCreate={onCreate}
              onEdit={onEdit}
              onDelete={onDelete}
              onVote={onVote}
              {...item}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
