import { X } from 'lucide-react'

import { es } from '../../../i18n/es'
import type { AvatarMember } from '../../../lib/avatars'
import { Avatar } from '../../../components/Avatar'
import { Modal } from '../../../components/Modal'
import { PageSpinner } from '../../../components/Spinner'

export type EventDetailView = {
  title: string
  description: string
  badgeLabel: string
  inkClass: string
  gradientClass: string
  meta: string
  people: AvatarMember[]
}

export type EventDetailModalProps = {
  titleId: string
  isLoading: boolean
  view: EventDetailView | null
  isClosing: boolean
  onRequestClose: () => void
}

const STAGGER_MS = 55

function CloseButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      aria-label={es.close}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-full text-ink-secondary outline-none transition-transform duration-[250ms] hover:rotate-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 sm:h-9 sm:w-9 ${className}`}
    >
      <X size={17} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}

export function EventDetailModal({ titleId, isLoading, view, isClosing, onRequestClose }: EventDetailModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      maxWidthClass="max-w-[520px]"
      entranceClass="animate-modal-detail-in"
    >
      {view ? (
        <>
          <div className={`flex flex-col gap-3 px-5 pb-[22px] pt-[26px] sm:px-[26px] ${view.gradientClass}`}>
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex h-[26px] items-center rounded-full bg-app-surface/75 px-3 text-xs font-semibold ${view.inkClass}`}
              >
                {view.badgeLabel}
              </span>
              <CloseButton onClick={onRequestClose} className="bg-app-surface/75" />
            </div>
            <h3
              id={titleId}
              className="font-display text-[26px] font-semibold leading-tight tracking-[-.01em] [text-wrap:pretty] [overflow-wrap:anywhere]"
            >
              {view.title}
            </h3>
            <p className="text-sm text-ink-secondary">{view.meta}</p>
          </div>

          <div className="flex max-h-[55vh] min-h-0 flex-col gap-3 overflow-y-auto overflow-x-hidden px-5 pb-[26px] pt-[22px] sm:px-[26px]">
            <h4 className="text-[13px] font-semibold text-ink-secondary">{es.description}</h4>
            <p className="mb-2 whitespace-pre-line text-[15px] leading-[1.6] text-ink-secondary [overflow-wrap:anywhere]">
              {view.description}
            </p>
            <h4 className="text-[13px] font-semibold text-ink-secondary">{es.attendees}</h4>
            {view.people.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {view.people.map((person, index) => (
                  <li
                    key={person.id}
                    className="flex h-[34px] animate-fade-up-md items-center gap-2 rounded-full bg-app-hover pl-1 pr-3 text-[13px]"
                    style={{ animationDelay: `${index * STAGGER_MS}ms` }}
                  >
                    <Avatar initials={person.initials} toneClass={person.toneClass} size={26} />
                    {person.name}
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
