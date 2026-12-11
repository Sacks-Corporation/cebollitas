import { ArrowLeft, Calendar, MapPin, Pencil, Trash2 } from 'lucide-react'

import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import type { Trip } from '../../types'
import { Avatar } from '../../components/Avatar'
import { PageSpinner } from '../../components/Spinner'
import { PhotoGallery } from './PhotoGallery'

export type TripDetail = {
  trip: Trip
  dateRange: string
  attendees: AvatarMember[]
  canEdit: boolean
  canDelete: boolean
}

export type TripDetailPageProps = {
  isLoading: boolean
  /** null when the trip does not exist. */
  detail: TripDetail | null
  activePhoto: number
  onBack: () => void
  onSelectPhoto: (index: number) => void
  onExpandPhoto: () => void
  onEdit: () => void
  onDelete: () => void
}

const STAGGER_MS = 55

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 animate-fade-up items-center gap-1.5 rounded-full border border-app-pill bg-app-surface pl-3 pr-4 text-sm font-semibold text-ink-secondary outline-none transition-[background-color,transform] duration-[250ms] hover:-translate-x-0.5 hover:bg-app-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 motion-reduce:transition-none sm:h-[38px]"
    >
      <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
      {es.back}
    </button>
  )
}

export function TripDetailPage({
  isLoading,
  detail,
  activePhoto,
  onBack,
  onSelectPhoto,
  onExpandPhoto,
  onEdit,
  onDelete,
}: TripDetailPageProps) {
  if (isLoading) {
    return <PageSpinner />
  }

  if (!detail) {
    return (
      <section className="flex flex-col items-center gap-4 rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center">
        <p className="text-ink-muted">{es.tripNotFound}</p>
        <BackButton onClick={onBack} />
      </section>
    )
  }

  const { trip, dateRange, attendees, canEdit, canDelete } = detail

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackButton onClick={onBack} />
        {canEdit || canDelete ? (
          <div className="flex animate-fade-up items-center gap-0.5">
            {canEdit ? (
              <button
                type="button"
                aria-label={es.editTrip}
                title={es.editTrip}
                onClick={onEdit}
                className={`${ACTION} text-ink-muted hover:bg-primary-50 hover:text-primary-700`}
              >
                <Pencil size={17} aria-hidden="true" />
              </button>
            ) : null}
            {canDelete ? (
              <button
                type="button"
                aria-label={es.deleteAction}
                title={es.deleteAction}
                onClick={onDelete}
                className={`${ACTION} text-error hover:bg-error-bg`}
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-start gap-5">
        <PhotoGallery
          photos={trip.photos}
          title={trip.title}
          activeIndex={activePhoto}
          onSelect={onSelectPhoto}
          onExpand={onExpandPhoto}
        />

        <article
          className="flex min-w-0 animate-fade-up-xl flex-col gap-4 rounded-[30px] border border-app-border bg-app-surface p-5 text-ink shadow-card sm:p-[26px]"
          style={{ animationDelay: '80ms' }}
        >
          <span className="inline-flex h-[26px] items-center self-start rounded-full bg-event-trip-bg px-3 text-xs font-semibold text-event-trip-ink">
            {es.eventTypeTrip}
          </span>
          <h2 className="font-display text-[32px] font-semibold leading-[1.1] tracking-[-.02em] [overflow-wrap:anywhere]">
            {trip.title}
          </h2>
          <p className="flex items-center gap-2 text-sm text-ink-secondary">
            <Calendar size={16} aria-hidden="true" className="shrink-0" />
            {dateRange}
          </p>
          <div className="flex items-start gap-2">
            <MapPin size={16} aria-hidden="true" className="mt-[7px] shrink-0 text-ink-secondary" />
            <ul className="flex min-w-0 flex-wrap gap-1.5">
              {trip.destinations.map((destination) => (
                <li
                  key={destination}
                  className="inline-flex min-h-7 max-w-full items-center rounded-full bg-event-trip-bg px-3 py-1 text-[13px] font-semibold text-event-trip-ink [overflow-wrap:anywhere]"
                >
                  {destination}
                </li>
              ))}
            </ul>
          </div>
          <p className="whitespace-pre-line text-[15px] leading-[1.6] text-ink-secondary [overflow-wrap:anywhere] [text-wrap:pretty]">
            {trip.description}
          </p>
          <hr className="border-t border-app-border-soft" />
          <h3 className="text-[13px] font-semibold text-ink-secondary">
            {es.attendees} ({trip.attendeeIds.length})
          </h3>
          {attendees.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {attendees.map((person, index) => (
                <li
                  key={person.id}
                  className="flex h-[34px] animate-fade-up-md items-center gap-2 rounded-full bg-app-hover pl-1 pr-3 text-[13px]"
                  style={{ animationDelay: `${index * STAGGER_MS}ms` }}
                >
                  <Avatar initials={person.initials} toneClass={person.toneClass} imageUrl={person.photoUrl} size={26} />
                  {person.displayName}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">-</p>
          )}
        </article>
      </div>
    </section>
  )
}
