import { Plus } from 'lucide-react'

import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import type { Event } from '../../types'
import { Button } from '../../components/Button'
import { FilterSelect, type FilterOption } from '../../components/FilterSelect'
import { PageSpinner } from '../../components/Spinner'
import { EventCard, type EventListItem } from '../../components/EventCard'

export type FilterView = {
  key: string
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export type EventRow = {
  key: string
  item: EventListItem
  canEdit: boolean
  canDelete: boolean
}

export type EventsPageProps = {
  filters: FilterView[]
  hasFilters: boolean
  isLoading: boolean
  rows: EventRow[]
  members: Map<string, AvatarMember>
  canCreate: boolean
  emptyMessage: string
  onClearFilters: () => void
  onCreate: () => void
  onOpen: (event: Event) => void
  onEdit: (event: Event) => void
  onDelete: (event: Event) => void
}

export function EventsPage({
  filters,
  hasFilters,
  isLoading,
  rows,
  members,
  canCreate,
  emptyMessage,
  onClearFilters,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
}: EventsPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex animate-fade-up flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[36px] font-semibold tracking-[-.02em] text-ink">{es.events}</h2>
        {canCreate ? (
          <Button onClick={onCreate} className="gap-2 pl-[18px] pr-[22px]">
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            {es.createEvent}
          </Button>
        ) : null}
      </div>

      {/* Stacks above the cards so open dropdowns are never covered. */}
      <div className="relative z-20 flex flex-wrap items-center gap-2.5">
        {filters.map((filter) => (
          <FilterSelect
            key={filter.key}
            label={filter.label}
            value={filter.value}
            options={filter.options}
            onChange={filter.onChange}
          />
        ))}
        {hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="h-11 animate-fade-in-md rounded-full px-2.5 text-sm font-semibold text-primary-500 outline-none transition-colors hover:text-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400"
          >
            {es.clearFilters}
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : rows.length === 0 ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {emptyMessage}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row, index) => (
            <EventCard
              key={row.key}
              item={row.item}
              index={index}
              members={members}
              canEdit={row.canEdit}
              canDelete={row.canDelete}
              onOpen={onOpen}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
