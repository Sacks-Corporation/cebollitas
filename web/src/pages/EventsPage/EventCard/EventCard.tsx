import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { Pencil, Trash2 } from 'lucide-react'

import type { AvatarMember } from '../../../lib/avatars'
import { AvatarStack } from '../../../components/AvatarStack'

export type EventCardProps = {
  title: string
  badgeLabel: string
  badgeClass: string
  cardClass: string
  day: string
  month: string
  meta: string
  members: AvatarMember[]
  totalAttendees: number
  index: number
  /** Trips navigate; other events call `onOpen`. */
  href?: string
  onOpen?: () => void
  /** Action buttons render only when their label is set. */
  editLabel?: string
  deleteLabel?: string
  onEdit: () => void
  onDelete: () => void
}

const STAGGER_MS = 55

const TITLE =
  'min-w-0 max-w-full text-left text-base font-semibold text-ink outline-none after:absolute after:inset-0 after:rounded-[26px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-400 sm:truncate'

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

/**
 * The whole card is clickable through the title (a real link/button stretched
 * with ::after), so the edit/delete buttons are not nested inside it.
 */
export function EventCard({
  title,
  badgeLabel,
  badgeClass,
  cardClass,
  day,
  month,
  meta,
  members,
  totalAttendees,
  index,
  href,
  onOpen,
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: EventCardProps) {
  return (
    <li
      className={clsx(
        'relative flex animate-fade-up flex-wrap items-center gap-x-3.5 gap-y-3 rounded-[26px] border p-3.5 text-ink shadow-[0_6px_20px_rgba(60,90,130,.06)] transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-[0_16px_34px_rgba(60,90,130,.12)] sm:flex-nowrap sm:gap-x-[18px] sm:pr-[18px]',
        cardClass,
      )}
      style={{ animationDelay: `${Math.min(index, 10) * STAGGER_MS}ms` }}
    >
      <div
        className={clsx('flex h-[66px] w-[62px] shrink-0 flex-col items-center justify-center rounded-[20px]', badgeClass)}
      >
        <span className="font-display text-2xl font-semibold leading-none">{day}</span>
        <span className="text-[11px] font-bold tracking-[.08em]">{month}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={clsx('inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold', badgeClass)}>
            {badgeLabel}
          </span>
          {href ? (
            <Link to={href} className={TITLE}>
              {title}
            </Link>
          ) : (
            <button type="button" onClick={onOpen} className={TITLE}>
              {title}
            </button>
          )}
        </div>
        <span className="text-[13px] text-ink-muted">{meta}</span>
      </div>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:shrink-0 sm:justify-start sm:gap-3">
        <AvatarStack members={members} total={totalAttendees} />
        {editLabel || deleteLabel ? (
          <div className="relative z-10 flex items-center gap-1">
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
    </li>
  )
}
