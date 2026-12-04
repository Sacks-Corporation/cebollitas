import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { Calendar, ImageIcon, Pencil, Trash2 } from 'lucide-react'

import type { AvatarMember } from '../../../lib/avatars'
import { AvatarStack } from '../../../components/AvatarStack'

export type TripCardProps = {
  index: number
  href: string
  title: string
  dateRange: string
  destinations: string[]
  /** null when the trip has no photos. */
  coverSrc: string | null
  photoCountLabel: string
  members: AvatarMember[]
  totalAttendees: number
  attendeesLabel: string
  /** The action buttons render only when their label is set. */
  editLabel: string | null
  deleteLabel: string | null
  onEdit: () => void
  onDelete: () => void
}

const STAGGER_MS = 55

const TITLE =
  'min-w-0 max-w-full font-display text-[20px] font-semibold leading-tight tracking-[-.01em] text-ink outline-none [overflow-wrap:anywhere] [text-wrap:pretty] after:absolute after:inset-0 after:rounded-[30px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-400'

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

/**
 * The whole card is clickable through the title link (stretched with ::after);
 * the action buttons sit above it with `relative z-10`, so nothing is nested.
 */
export function TripCard({
  index,
  href,
  title,
  dateRange,
  destinations,
  coverSrc,
  photoCountLabel,
  members,
  totalAttendees,
  attendeesLabel,
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: TripCardProps) {
  return (
    <li
      className="relative flex animate-fade-up flex-col overflow-hidden rounded-[30px] border border-app-border bg-white text-ink shadow-[0_8px_24px_rgba(60,90,130,.06)] transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(60,90,130,.14)] motion-reduce:transition-none"
      style={{ animationDelay: `${Math.min(index, 10) * STAGGER_MS}ms` }}
    >
      <div className="relative h-[190px] shrink-0 overflow-hidden">
        {coverSrc ? (
          <img src={coverSrc} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div aria-hidden="true" className="trip-placeholder absolute inset-0 grid place-items-center text-event-trip-ink">
            <ImageIcon size={38} strokeWidth={1.5} className="opacity-50" />
          </div>
        )}
        <span className="absolute bottom-3 right-3 inline-flex h-[26px] items-center rounded-full bg-white/[.88] px-2.5 text-xs font-semibold text-[#4A5A70] backdrop-blur-[8px]">
          {photoCountLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-[18px]">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1">
            <Link to={href} className={TITLE}>
              {title}
            </Link>
          </h3>
          {editLabel || deleteLabel ? (
            <div className="relative z-10 -mr-2 -mt-1.5 flex shrink-0 items-center gap-0.5">
              {editLabel ? (
                <button
                  type="button"
                  aria-label={editLabel}
                  title={editLabel}
                  onClick={onEdit}
                  className={clsx(ACTION, 'text-ink-muted hover:bg-primary-50 hover:text-primary-700')}
                >
                  <Pencil size={17} aria-hidden="true" />
                </button>
              ) : null}
              {deleteLabel ? (
                <button
                  type="button"
                  aria-label={deleteLabel}
                  title={deleteLabel}
                  onClick={onDelete}
                  className={clsx(ACTION, 'text-error hover:bg-error-bg')}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <p className="flex items-center gap-1.5 text-[13px] text-ink-label">
          <Calendar size={14} aria-hidden="true" className="shrink-0" />
          {dateRange}
        </p>

        <ul className="flex flex-wrap gap-1.5">
          {destinations.map((destination) => (
            <li
              key={destination}
              className="inline-flex h-[26px] min-w-0 max-w-full items-center rounded-full bg-event-trip-bg px-2.5 text-xs font-semibold text-event-trip-ink"
            >
              <span className="truncate">{destination}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <AvatarStack members={members} total={totalAttendees} />
          <span className="text-[13px] text-ink-muted">{attendeesLabel}</span>
        </div>
      </div>
    </li>
  )
}
