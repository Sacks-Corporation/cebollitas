import clsx from 'clsx'
import { Pencil, Plus, Star, Trash2, Trophy } from 'lucide-react'

import { es } from '../../i18n/es'
import type { CebollitasMatch } from '../../types'
import { Button } from '../../components/Button'
import { PageSpinner } from '../../components/Spinner'

export type TeamPanel = {
  key: string
  title: string
  formation: string
  players: string[]
  isWinner: boolean
  panelClass: string
}

export type CebollitasMatchRow = {
  match: CebollitasMatch
  organizerLabel: string
  day: string
  monthLabel: string
  openLabel: string
  winnerLabel: string
  winnerClass: string
  canchaLabel: string
  panels: TeamPanel[]
  canManage: boolean
}

export type FootballCebollitasMatchesPageProps = {
  isLoading: boolean
  rows: CebollitasMatchRow[]
  canCreate: boolean
  emptyMessage: string
  onCreate: () => void
  onOpen: (match: CebollitasMatch) => void
  onEdit: (match: CebollitasMatch) => void
  onDelete: (match: CebollitasMatch) => void
}

const STAGGER_MS = 55
const MAX_STAGGERED_ROWS = 10

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

export function FootballCebollitasMatchesPage({
  isLoading,
  rows,
  canCreate,
  emptyMessage,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
}: FootballCebollitasMatchesPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex animate-fade-up flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[36px] font-semibold tracking-[-.02em] text-ink">
          {es.footballCebollitasMatches}
        </h2>
        {canCreate ? (
          <Button onClick={onCreate} className="gap-2 pl-[18px] pr-[22px]">
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            {es.createCebollitasMatch}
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
        <ul className="flex flex-col gap-3.5">
          {rows.map((row, index) => (
            <li
              key={row.match.id}
              className="animate-fade-up-xl relative flex flex-col gap-3.5 rounded-[28px] border border-app-border bg-app-surface p-4 shadow-card-sm transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-hover motion-reduce:transition-none"
              style={{ animationDelay: `${Math.min(index, MAX_STAGGERED_ROWS) * STAGGER_MS}ms` }}
            >
              {/* Stretched over the whole card; the actions sit above it (z-10). */}
              <button
                type="button"
                aria-label={row.openLabel}
                onClick={() => onOpen(row.match)}
                className="absolute inset-0 rounded-[28px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
              />

              <div className="flex flex-wrap items-center gap-3">
                <div className="grid h-[58px] w-14 shrink-0 place-items-center rounded-[18px] bg-app-hover py-1.5 text-center">
                  <span className="flex flex-col items-center leading-none">
                    <span className="font-display text-[22px] font-semibold text-ink">{row.day}</span>
                    <span className="mt-1 text-[10.5px] font-bold tracking-[.08em] text-ink-muted">{row.monthLabel}</span>
                  </span>
                </div>
                <span
                  className={clsx(
                    'inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold',
                    row.winnerClass,
                  )}
                >
                  {row.winnerLabel}
                </span>
                <span className="inline-flex h-7 items-center rounded-full bg-app-hover px-3 text-[13px] font-semibold text-ink-secondary">
                  {row.canchaLabel}
                </span>

                <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted sm:ml-auto">
                  {row.match.figura ? (
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <Star size={14} fill="#F2B24A" stroke="#F2B24A" aria-hidden="true" className="shrink-0" />
                      <span className="min-w-0">
                        {es.figura}: <b className="font-semibold text-ink">{row.match.figura}</b>
                      </span>
                    </span>
                  ) : null}
                  <span>
                    {es.organizer}: <b className="font-semibold text-ink">{row.organizerLabel}</b>
                  </span>
                </div>

                {row.canManage ? (
                  <div className="relative z-10 flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label={es.editCebollitasMatch}
                      title={es.editCebollitasMatch}
                      onClick={() => onEdit(row.match)}
                      className={clsx(ACTION, 'text-ink-muted hover:bg-primary-50 hover:text-primary-700')}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={es.deleteCebollitasTitle}
                      title={es.deleteCebollitasTitle}
                      onClick={() => onDelete(row.match)}
                      className={clsx(ACTION, 'text-error hover:bg-error-bg')}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-2.5">
                {row.panels.map((panel) => (
                  <div key={panel.key} className={clsx('rounded-[20px] border px-3.5 py-3', panel.panelClass)}>
                    <p className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-ink">
                      <span>
                        {panel.title} <span className="font-medium text-ink-muted">· {panel.formation}</span>
                      </span>
                      {panel.isWinner ? (
                        <>
                          <Trophy size={14} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-success" />
                          <span className="sr-only">{es.winner}</span>
                        </>
                      ) : null}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {panel.players.map((player, playerIndex) => (
                        <li
                          key={playerIndex}
                          className="inline-flex h-7 items-center rounded-full bg-app-surface/85 px-[11px] text-[13px] text-ink"
                        >
                          {player}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
