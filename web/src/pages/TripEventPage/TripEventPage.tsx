import { Plus } from 'lucide-react'

import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import type { Trip } from '../../types'
import { Button } from '../../components/Button'
import { PageSpinner } from '../../components/Spinner'
import { TripCard } from './TripCard'

export type TripRow = {
  trip: Trip
  canEdit: boolean
  canDelete: boolean
}

export type TripEventPageProps = {
  isLoading: boolean
  rows: TripRow[]
  members: Map<string, AvatarMember>
  canCreate: boolean
  emptyMessage: string
  onCreate: () => void
  onEdit: (trip: Trip) => void
  onDelete: (trip: Trip) => void
}

export function TripEventPage({ isLoading, rows, members, canCreate, emptyMessage, onCreate, onEdit, onDelete }: TripEventPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex animate-fade-up flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[36px] font-semibold tracking-[-.02em] text-ink">{es.trips}</h2>
        {canCreate ? (
          <Button onClick={onCreate} className="gap-2 pl-[18px] pr-[22px]">
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            {es.createTrip}
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : rows.length === 0 ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {emptyMessage}
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[18px]">
          {rows.map((row, index) => (
            <TripCard
              key={row.trip.id}
              trip={row.trip}
              index={index}
              members={members}
              canEdit={row.canEdit}
              canDelete={row.canDelete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
