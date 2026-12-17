import { ImageIcon, X } from 'lucide-react'

import { es } from '../../i18n/es'
import type { AvatarMember } from '../../lib/avatars'
import { Avatar } from '../Avatar'
import { Button } from '../Button'
import { Modal } from '../Modal'
import { PageSpinner, Spinner } from '../Spinner'

export type MonthlyDetailView = {
  title: string
  description: string
  imageSrc: string | null
  imagePosition: string
  badgeLabel: string
  info: { label: string; value: string }[]
  averageText: string
  votersText: string
  people: AvatarMember[]
}

export type MyVoteView = {
  status: 'loading' | 'error' | 'none' | 'voted'
  scores: { label: string; value: number }[]
  averageText: string
}

export type MonthlyEventDetailModalProps = {
  titleId: string
  isLoading: boolean
  view: MonthlyDetailView | null
  vote: MyVoteView
  canVote: boolean
  isClosing: boolean
  onRequestClose: () => void
  onVote: () => void
}

const STAGGER_MS = 55

function CloseButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      aria-label={es.close}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-full text-ink-secondary outline-none transition-transform duration-[250ms] hover:rotate-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 motion-reduce:transition-none sm:h-[38px] sm:w-[38px] ${className}`}
    >
      <X size={17} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}

export function MonthlyEventDetailModal({
  titleId,
  isLoading,
  view,
  vote,
  canVote,
  isClosing,
  onRequestClose,
  onVote,
}: MonthlyEventDetailModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      maxWidthClass="max-w-[540px]"
      entranceClass="animate-modal-detail-in"
    >
      {view ? (
        <>
          <div className="relative h-[200px] shrink-0 bg-[linear-gradient(150deg,var(--monthly-tint),var(--monthly-bg))]">
            {view.imageSrc ? (
              <img
                src={view.imageSrc}
                alt={view.title}
                style={{ objectPosition: view.imagePosition }}
                className="h-full w-full object-cover"
              />
            ) : (
              <div aria-hidden="true" className="absolute inset-0 grid place-items-center text-event-monthly-ink opacity-50">
                <ImageIcon size={44} strokeWidth={1.5} />
              </div>
            )}
            <CloseButton onClick={onRequestClose} className="absolute right-3.5 top-3.5 bg-app-surface/90 backdrop-blur-sm" />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-5 pb-[26px] pt-[22px] sm:px-[26px]">
            <span className="inline-flex h-[26px] shrink-0 items-center self-start rounded-full bg-event-monthly-bg px-3 text-xs font-semibold text-event-monthly-ink">
              {view.badgeLabel}
            </span>
            <h3
              id={titleId}
              className="-mt-1 font-display text-[26px] font-semibold leading-tight tracking-[-.01em] [text-wrap:pretty] [overflow-wrap:anywhere]"
            >
              {view.title}
            </h3>
            <p className="whitespace-pre-line text-[15px] leading-[1.6] text-ink-secondary [overflow-wrap:anywhere] [text-wrap:pretty]">
              {view.description}
            </p>

            <dl className="grid grid-cols-2 gap-2">
              {view.info.map((item) => (
                <div key={item.label} className="flex min-w-0 flex-col gap-0.5 rounded-2xl bg-app-hover px-3.5 py-2.5">
                  <dt className="text-[11.5px] text-ink-muted">{item.label}</dt>
                  <dd className="text-sm font-semibold [overflow-wrap:anywhere]">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-0.5 rounded-[20px] bg-highlight-bg px-4 py-3.5">
                <span className="text-xs font-semibold text-warning-ink">{es.generalAverage}</span>
                <span className="font-display text-[34px] font-semibold leading-[1.1] text-highlight-ink">{view.averageText}</span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-[20px] bg-app-hover px-4 py-3.5">
                <span className="text-xs font-semibold text-ink-muted">{es.voters}</span>
                <span className="font-display text-[34px] font-semibold leading-[1.1]">{view.votersText}</span>
              </div>
            </div>

            <section className="flex flex-col gap-3 rounded-[22px] border border-event-monthly-border bg-event-monthly-panel p-4">
              <h4 className="text-sm font-bold">{es.myVote}</h4>
              {vote.status === 'loading' ? (
                <div className="flex justify-center py-1">
                  <Spinner />
                </div>
              ) : null}
              {vote.status === 'error' ? (
                <p role="alert" className="text-[13px] text-error">
                  {es.voteLoadError}
                </p>
              ) : null}
              {vote.status === 'voted' ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {vote.scores.map((score) => (
                      <div key={score.label} className="flex min-w-0 flex-col gap-0.5 rounded-2xl bg-app-surface p-2.5 text-center">
                        <span className="truncate text-[11px] font-semibold uppercase tracking-[.04em] text-ink-muted">
                          {score.label}
                        </span>
                        <span className="font-display text-2xl font-semibold text-event-monthly-ink">{score.value}</span>
                      </div>
                    ))}
                  </div>
                  <span className="text-[13px] font-semibold text-event-monthly-ink">
                    {es.myAverage}: {vote.averageText}
                  </span>
                </>
              ) : null}
              {vote.status === 'none' ? <span className="text-[13px] text-ink-muted">{es.voteNotCast}</span> : null}
              {canVote ? (
                <Button variant="monthly" size="sm" onClick={onVote}>
                  {es.rankMonthlyEvent}
                </Button>
              ) : null}
            </section>

            <h4 className="text-[13px] font-semibold text-ink-secondary">{es.attendees}</h4>
            {view.people.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {view.people.map((person, index) => (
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
          </div>
        </>
      ) : (
        <div className="relative px-6 py-4">
          <h3 id={titleId} className="sr-only">
            {es.eventDetail}
          </h3>
          <CloseButton onClick={onRequestClose} className="absolute right-4 top-4 bg-app-chip" />
          {isLoading ? <PageSpinner /> : <p className="py-16 text-center text-ink-muted">{es.noData}</p>}
        </div>
      )}
    </Modal>
  )
}
