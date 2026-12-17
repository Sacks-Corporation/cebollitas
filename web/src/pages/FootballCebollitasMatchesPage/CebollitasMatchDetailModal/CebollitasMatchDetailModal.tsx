import clsx from 'clsx'
import { Star, X } from 'lucide-react'

import { es } from '../../../i18n/es'
import { displayNameOf } from '../../../lib/avatars'
import type { CebollitasMatch } from '../../../types'
import { Modal } from '../../../components/Modal'
import { CebollitasPitch } from '../CebollitasPitch'

export type CebollitasMatchDetailModalProps = {
  titleId: string
  isClosing: boolean
  onRequestClose: () => void
  match: CebollitasMatch
  dateLabel: string
  winnerLabel: string
  winnerClass: string
  canchaLabel: string
}

export function CebollitasMatchDetailModal({
  titleId,
  isClosing,
  onRequestClose,
  match,
  dateLabel,
  winnerLabel,
  winnerClass,
  canchaLabel,
}: CebollitasMatchDetailModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      maxWidthClass="max-w-[760px]"
      entranceClass="animate-modal-detail-in"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2.5">
            <h3 id={titleId} className="font-display text-2xl font-semibold tracking-[-.01em]">
              {es.cebollitasMatchDetail}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-secondary">{dateLabel}</span>
              <span
                className={clsx('inline-flex h-[26px] items-center rounded-full px-3 text-xs font-semibold', winnerClass)}
              >
                {winnerLabel}
              </span>
              <span className="inline-flex h-[26px] items-center rounded-full bg-app-chip px-3 text-xs font-semibold text-ink-secondary">
                {canchaLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label={es.close}
            onClick={onRequestClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-app-hover text-ink-label outline-none transition-all duration-[250ms] hover:rotate-90 hover:bg-app-border-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 sm:h-[38px] sm:w-[38px]"
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <CebollitasPitch match={match} />

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-muted">
          {match.figura ? (
            <span className="inline-flex items-center gap-1.5">
              <Star size={15} fill="#F2B24A" stroke="#F2B24A" aria-hidden="true" />
              {es.figura}: <b className="font-semibold text-ink">{match.figura}</b>
            </span>
          ) : null}
          <span>
            {es.organizer}: <b className="font-semibold text-ink">{displayNameOf({ name: match.organizerName, nickname: match.organizerNickname })}</b>
          </span>
        </div>
      </div>
    </Modal>
  )
}
