import { ChevronDown, Pencil } from 'lucide-react'
import clsx from 'clsx'

import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import type { Event, RoleCode } from '../../types'
import { Avatar } from '../../components/Avatar'
import { EventCard } from '../../components/EventCard'
import { PageSpinner } from '../../components/Spinner'
import { RoleChip } from './RoleChip'
import { StatTile } from './StatTile'

export type StatView = {
  key: string
  label: string
  value: string
  caption: string
}

export type ProfilePageProps = {
  isLoading: boolean
  isError: boolean
  name: string
  email: string
  nickname: string | null
  photoId: string | null
  initials: string
  toneClass: string
  roles: RoleCode[]
  stats: StatView[]
  events: Event[]
  eventsLoading: boolean
  eventsError: boolean
  members: Map<string, AvatarMember>
  isEventsOpen: boolean
  onToggleEvents: () => void
  onOpenEvent: (event: Event) => void
  onEditProfile: () => void
}

const SURFACE = 'rounded-[28px] border border-app-border bg-app-surface shadow-card-sm'

export function ProfilePage({
  isLoading,
  isError,
  name,
  email,
  nickname,
  photoId,
  initials,
  toneClass,
  roles,
  stats,
  events,
  eventsLoading,
  eventsError,
  members,
  isEventsOpen,
  onToggleEvents,
  onOpenEvent,
  onEditProfile,
}: ProfilePageProps) {
  if (isLoading) {
    return <PageSpinner />
  }
  if (isError) {
    return (
      <p
        role="alert"
        className="animate-fade-in rounded-[28px] border border-error-border bg-error-bg px-6 py-8 text-center text-error-ink"
      >
        {es.profileLoadError}
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <header
        className={`${SURFACE} flex animate-fade-up flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7`}
      >
        <Avatar initials={initials} toneClass={toneClass} size={80} imageUrl={photoId} />
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="break-words font-display text-[28px] font-semibold leading-tight tracking-[-.02em] text-ink sm:text-[34px]">
            {name}
          </h2>
          <p className="break-all text-[15px] text-ink-muted">{email}</p>
          {nickname ? (
            <p className="text-[13px] text-ink-muted">
              {es.profileNickname}: <span className="font-semibold text-ink-secondary">{nickname}</span>
            </p>
          ) : null}
          {roles.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <RoleChip key={role} role={role} />
              ))}
            </ul>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 self-end rounded-full border border-app-border-strong bg-app-surface px-4 text-sm font-semibold text-ink-secondary transition-colors hover:bg-app-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:ml-auto sm:self-center"
        >
          <Pencil size={15} aria-hidden="true" />
          {es.profileEdit}
        </button>
      </header>

      <ul aria-label={es.profileStats} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <StatTile key={stat.key} label={stat.label} value={stat.value} caption={stat.caption} index={index} />
        ))}
      </ul>

      {/* TODO(encuestas): el componente de encuestas se desarrolla en otra tarea */}

      <section aria-labelledby="profile-events-title" className="flex flex-col gap-4">
        <h3 id="profile-events-title" className="font-display text-2xl font-semibold tracking-[-.01em] text-ink">
          <button
            type="button"
            aria-expanded={isEventsOpen}
            aria-controls="profile-events-body"
            onClick={onToggleEvents}
            className="-mx-2 flex min-h-[44px] w-[calc(100%+1rem)] items-center gap-3 rounded-2xl px-2 text-left font-[inherit] tracking-[inherit] transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <span>{es.profileMyEvents}</span>
            {!eventsLoading && !eventsError ? (
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-primary-100 px-2.5 text-[13px] font-bold text-primary-700">
                {events.length}
              </span>
            ) : null}
            <ChevronDown
              size={20}
              aria-hidden="true"
              className={clsx(
                'ml-auto shrink-0 text-ink-muted motion-safe:transition-transform motion-safe:duration-[250ms]',
                isEventsOpen && 'rotate-180',
              )}
            />
          </button>
        </h3>

        <div
          id="profile-events-body"
          inert={!isEventsOpen}
          className={clsx(
            'grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.2,.8,.2,1)]',
            isEventsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          {/* Clip while collapsed; when open, let the cards' hover lift and shadow paint past the edge. */}
          <div className={clsx('min-h-0 overflow-clip', isEventsOpen && '[overflow-clip-margin:16px]')}>
            {eventsLoading ? (
              <PageSpinner />
            ) : eventsError ? (
              <p
                role="alert"
                className="rounded-[28px] border border-error-border bg-error-bg px-6 py-8 text-center text-error-ink"
              >
                {es.profileEventsLoadError}
              </p>
            ) : events.length === 0 ? (
              <p className="rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
                {es.profileNoEvents}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {events.map((event, index) => (
                  <EventCard
                    key={event.id}
                    item={{ kind: 'event', data: event }}
                    index={index}
                    members={members}
                    canEdit={false}
                    canDelete={false}
                    onOpen={onOpenEvent}
                    onEdit={() => undefined}
                    onDelete={() => undefined}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </section>
  )
}
