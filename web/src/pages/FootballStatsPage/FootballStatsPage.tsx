import { ArrowDown, ArrowUp } from 'lucide-react'
import clsx from 'clsx'

import { es } from '../../i18n/es'
import { Avatar } from '../../components/Avatar'
import { PageSpinner } from '../../components/Spinner'

export type SortKey = 'playerName' | 'played' | 'won' | 'drawn' | 'lost' | 'goals' | 'winRate'
export type SortDir = 'asc' | 'desc'
export type WinRateTier = 'high' | 'medium' | 'low'

export type StatsRow = {
  userId: string
  name: string
  photoUrl: string | null
  initials: string
  toneClass: string
  played: number
  won: number
  drawn: number
  lost: number
  goals: number
  winRateLabel: string
  winRateTier: WinRateTier
}

export type FootballStatsPageProps = {
  isLoading: boolean
  isEmpty: boolean
  emptyMessage: string
  rows: StatsRow[]
  sortKey: SortKey
  sortDir: SortDir
  onSort: (key: SortKey) => void
}

const STAGGER_MS = 55

const COLUMNS: { key: SortKey; label: string; width: string }[] = [
  { key: 'playerName', label: es.matchPlayer, width: 'w-[29%]' },
  { key: 'played', label: es.statsPlayed, width: 'w-[11.2%]' },
  { key: 'won', label: es.statsWon, width: 'w-[11.2%]' },
  { key: 'drawn', label: es.statsDrawn, width: 'w-[11.2%]' },
  { key: 'lost', label: es.statsLost, width: 'w-[11.2%]' },
  { key: 'goals', label: es.statsGoals, width: 'w-[11.2%]' },
  { key: 'winRate', label: es.statsWinRate, width: 'w-[15%]' },
]

// Full class names so Tailwind can see them statically.
const TIER_STYLES: Record<WinRateTier, string> = {
  high: 'bg-success-bg text-success-ink',
  medium: 'bg-warning-bg text-warning-ink',
  low: 'bg-error-bg text-error-ink',
}

// The row hover lives on the cells (a <tr> cannot have a radius); the first/last ones round the ends.
const CELL = 'py-2.5 text-[15px] tabular-nums text-ink transition-colors duration-[250ms] group-hover:bg-app-hover'
const FIRST_CELL = 'rounded-l-[18px] pl-3.5 pr-1'
const MIDDLE_CELL = 'px-1 text-right'
const LAST_CELL = 'rounded-r-[18px] pl-1 pr-3.5 text-right'

export function FootballStatsPage({ isLoading, isEmpty, emptyMessage, rows, sortKey, sortDir, onSort }: FootballStatsPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="animate-fade-up font-display text-[36px] font-semibold tracking-[-.02em] text-ink">
        {es.footballStats}
      </h2>

      {isLoading ? (
        <PageSpinner />
      ) : isEmpty ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {emptyMessage}
        </p>
      ) : (
        <div className="overflow-x-auto overflow-y-hidden rounded-[28px] border border-app-border bg-app-surface p-2 shadow-card">
          <table className="w-full min-w-[800px] table-fixed border-separate border-spacing-0">
            <colgroup>
              {COLUMNS.map((col) => (
                <col key={col.key} className={col.width} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {COLUMNS.map((col, index) => {
                  const isActive = sortKey === col.key
                  const isFirst = index === 0
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      className={clsx(
                        'bg-app-hover py-0 text-xs font-bold uppercase tracking-[.04em]',
                        isFirst ? 'rounded-l-[20px] pl-3.5' : 'pl-1',
                        index === COLUMNS.length - 1 ? 'rounded-r-[20px] pr-3.5' : 'pr-1',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className={clsx(
                          'flex min-h-[40px] w-full select-none items-center gap-1 rounded-lg uppercase tracking-[.04em] transition-colors duration-200 hover:text-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500',
                          isFirst ? 'justify-start text-left' : 'justify-end text-right',
                          isActive ? 'text-primary-700' : 'text-ink-muted',
                        )}
                      >
                        {col.label}
                        {isActive ? (
                          sortDir === 'asc' ? (
                            <ArrowUp size={13} strokeWidth={2.4} aria-hidden="true" />
                          ) : (
                            <ArrowDown size={13} strokeWidth={2.4} aria-hidden="true" />
                          )
                        ) : null}
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {/* Keyed by position, not by user: keying by user makes React move DOM nodes when sorting,
                  which replays the entrance animation on only some rows. */}
              {rows.map((row, index) => (
                <tr
                  key={index}
                  className="group animate-fade-up-row"
                  style={{ animationDelay: `${index * STAGGER_MS}ms` }}
                >
                  <td className={clsx(CELL, FIRST_CELL)}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar initials={row.initials} toneClass={row.toneClass} imageUrl={row.photoUrl} size={32} />
                      <span className="truncate font-semibold">{row.name}</span>
                    </div>
                  </td>
                  <td className={clsx(CELL, MIDDLE_CELL)}>{row.played}</td>
                  <td className={clsx(CELL, MIDDLE_CELL)}>{row.won}</td>
                  <td className={clsx(CELL, MIDDLE_CELL)}>{row.drawn}</td>
                  <td className={clsx(CELL, MIDDLE_CELL)}>{row.lost}</td>
                  <td className={clsx(CELL, MIDDLE_CELL, 'font-semibold')}>{row.goals}</td>
                  <td className={clsx(CELL, LAST_CELL)}>
                    <span
                      className={clsx(
                        'inline-flex h-7 items-center rounded-full px-3 text-[13px] font-bold',
                        TIER_STYLES[row.winRateTier],
                      )}
                    >
                      {row.winRateLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
