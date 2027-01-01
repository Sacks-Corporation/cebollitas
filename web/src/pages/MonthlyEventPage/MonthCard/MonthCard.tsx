import clsx from 'clsx'
import { ImageIcon, MapPin, Pencil, Star, Trash2 } from 'lucide-react'

import { es } from '../../../i18n/es'
import { Avatar } from '../../../components/Avatar'
import { Button } from '../../../components/Button'
import { organizerLabel } from '../../../lib/format'

export type OrganizerView = {
  key: string
  name: string
  photoUrl: string | null
  initials: string
  toneClass: string
}

export type MonthCardProps = {
  index: number
  monthLabel: string
  isCurrentMonth: boolean
  imageSrc: string | null
  imagePosition: string
  imageAlt: string
  /** Background + ink of the month's pastel placeholder. */
  placeholderToneClass: string
  /** Two-month period. */
  isBimester: boolean
  /** At least one entry (a placeholder when unassigned). */
  organizers: OrganizerView[]
  /** null when the month has no event yet. */
  eventTitle: string | null
  location: string | null
  amountText: string | null
  averageText: string | null
  showOrganizeNotice: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  canVote: boolean
  editLabel: string
  deleteLabel: string
  createLabel: string
  voteLabel: string
  onOpen: () => void
  onCreate: () => void
  onEdit: () => void
  onDelete: () => void
  onVote: () => void
}

const STAGGER_MS = 55

const TITLE =
  'min-w-0 max-w-full text-left text-base font-semibold text-ink outline-none [overflow-wrap:anywhere] [text-wrap:pretty] after:absolute after:inset-0 after:rounded-[28px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-400'

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

const CHIP = 'inline-flex h-[26px] min-w-0 max-w-full items-center gap-[5px] rounded-full bg-app-hover px-2.5 text-xs text-ink-secondary'

const VOTE_BUTTON =
  'relative z-10 inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-full border-[1.5px] border-event-monthly-btn bg-event-monthly-card text-sm font-semibold text-event-monthly-deep outline-none transition-all duration-[250ms] hover:border-event-monthly-line hover:bg-event-monthly-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 active:scale-[.97]'

/**
 * Month tile. When it has an event the whole card is clickable through the title
 * (a real button stretched with ::after); the action buttons sit above it with
 * `relative z-10`, so nothing is nested inside a button.
 */
export function MonthCard({
  index,
  monthLabel,
  isCurrentMonth,
  imageSrc,
  imagePosition,
  imageAlt,
  placeholderToneClass,
  isBimester,
  organizers,
  eventTitle,
  location,
  amountText,
  averageText,
  showOrganizeNotice,
  canCreate,
  canEdit,
  canDelete,
  canVote,
  editLabel,
  deleteLabel,
  createLabel,
  voteLabel,
  onOpen,
  onCreate,
  onEdit,
  onDelete,
  onVote,
}: MonthCardProps) {
  const hasBottom = showOrganizeNotice || canCreate || canVote
  const [first] = organizers
  const isShared = organizers.length > 1

  const actions =
    canEdit || canDelete ? (
      <div className="relative z-10 -my-1 -mr-2 flex shrink-0 items-center gap-0.5">
        {canEdit ? (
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
        {canDelete ? (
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
    ) : null

  return (
    <li
      className="relative flex animate-fade-up flex-col overflow-hidden rounded-[28px] border border-app-border bg-app-surface text-ink shadow-card-md transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-hover motion-reduce:transition-none"
      style={{ animationDelay: `${index * STAGGER_MS}ms` }}
    >
      <div className="relative h-[150px] shrink-0 overflow-hidden">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={imageAlt}
            loading="lazy"
            style={{ objectPosition: imagePosition }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div aria-hidden="true" className={clsx('absolute inset-0 grid place-items-center', placeholderToneClass)}>
            <ImageIcon size={34} strokeWidth={1.5} className="opacity-[.55]" />
          </div>
        )}
        <span
          className={clsx(
            'absolute left-3 top-3 inline-flex h-[30px] items-center rounded-full bg-app-surface/90 font-display font-semibold text-ink backdrop-blur-sm',
            // Smaller so a two-month title and the "current" badge fit a 260px card.
            isBimester ? 'px-3 text-[13px]' : 'px-3.5 text-[15px]',
          )}
        >
          {monthLabel}
        </span>
        {isCurrentMonth ? (
          <span className="absolute right-3 top-3 inline-flex h-[26px] items-center rounded-full bg-ink px-2.5 text-xs font-semibold text-app-surface">
            {isBimester ? es.bimesterCurrent : es.monthCurrent}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-[18px] pb-[18px] pt-4">
        {isShared ? (
          // One row per person, wrapping names: neither organizer gets truncated away.
          <div className="flex items-start gap-2.5">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 leading-tight">
              <span className="text-[11.5px] text-ink-muted">{organizerLabel(organizers.length)}</span>
              <ul className="flex flex-col gap-1.5">
                {organizers.map((person) => (
                  <li key={person.key} className="flex items-center gap-2">
                    <Avatar initials={person.initials} toneClass={person.toneClass} imageUrl={person.photoUrl} size={26} />
                    <span className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">{person.name}</span>
                  </li>
                ))}
              </ul>
            </div>
            {actions}
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Avatar initials={first.initials} toneClass={first.toneClass} imageUrl={first.photoUrl} size={30} />
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[11.5px] text-ink-muted">{es.organizer}</span>
              <span className="truncate text-sm font-semibold">{first.name}</span>
            </div>
            {actions}
          </div>
        )}

        {eventTitle ? (
          <div className="flex flex-col gap-2">
            <h3 className="min-w-0">
              <button type="button" onClick={onOpen} className={TITLE}>
                {eventTitle}
              </button>
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {location ? (
                <span className={CHIP}>
                  <MapPin size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{location}</span>
                </span>
              ) : null}
              {amountText ? <span className={CHIP}>{amountText}</span> : null}
              {averageText ? (
                <span className="inline-flex h-[26px] items-center gap-[5px] rounded-full bg-warning-bg px-2.5 text-xs font-bold text-warning-ink">
                  <Star size={12} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  <span className="sr-only">{es.generalAverage}: </span>
                  {averageText}
                </span>
              ) : null}
            </div>
          </div>
        ) : showOrganizeNotice ? null : (
          <span className="text-sm text-ink-disabled">{es.monthNoEvent}</span>
        )}

        {hasBottom ? (
          <div className="mt-auto flex flex-col gap-2.5">
            {showOrganizeNotice ? (
              <span className="rounded-2xl bg-primary-50 px-3 py-2.5 text-[13px] font-semibold text-primary-700">
                {isBimester ? es.bimesterOrganizerMessage : es.monthOrganizerMessage}
              </span>
            ) : null}
            {canCreate ? (
              <Button size="sm" aria-label={createLabel} onClick={onCreate} className="relative z-10 w-full">
                {es.createMonthlyEvent}
              </Button>
            ) : null}
            {canVote ? (
              <button type="button" aria-label={voteLabel} onClick={onVote} className={VOTE_BUTTON}>
                <Star size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                {es.rankMonthlyEvent}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}
