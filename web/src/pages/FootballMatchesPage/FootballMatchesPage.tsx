import { Pencil, Plus, Trash2 } from 'lucide-react'
import clsx from 'clsx'

import { es } from '../../i18n/es'
import type { Match } from '../../types'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { FilterSelect, type FilterOption } from '../../components/FilterSelect'
import { PageSpinner } from '../../components/Spinner'

export type FilterView = {
  key: string
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export type MatchRow = {
  match: Match
  displayName: string
  photoUrl: string | null
  initials: string
  toneClass: string
  dateLabel: string
  resultLabel: string
  resultClass: string
  goals: number
  stadium: string | null
  canManage: boolean
}

export type FootballMatchesPageProps = {
  isLoading: boolean
  /** True when there are no matches at all (not just none after filtering). */
  isEmpty: boolean
  filters: FilterView[]
  rows: MatchRow[]
  /** Shows the actions column. Computed over all matches so the table keeps its shape while filtering. */
  showActions: boolean
  canCreate: boolean
  /** Shown when there are no matches at all. */
  emptyMessage: string
  onCreate: () => void
  onEdit: (match: Match) => void
  onDelete: (match: Match) => void
}

const STAGGER_MS = 55
const MAX_STAGGERED_ROWS = 12

const BASE_COLUMNS = [
  { label: es.matchPlayer, align: 'left', widths: ['w-[32%]', 'w-[29%]'] },
  { label: es.matchDate, align: 'left', widths: ['w-[16%]', 'w-[14%]'] },
  { label: es.matchResult, align: 'left', widths: ['w-[16%]', 'w-[14%]'] },
  { label: es.matchGoals, align: 'right', widths: ['w-[9%]', 'w-[8%]'] },
  { label: es.matchStadium, align: 'left', widths: ['w-[27%]', 'w-[21%]'] },
] as const

const ACTIONS_WIDTH = 'w-[14%]'

// The row hover lives on the cells (a <tr> cannot have a radius); the first/last ones round the ends.
// Vertical padding, font size and color are set per cell: clsx does not merge conflicting utilities.
const CELL = 'px-1 tabular-nums transition-colors duration-200 group-hover:bg-app-hover'
const TEXT_CELL = 'py-2.5 text-[15px]'

const ACTION =
  'grid h-10 w-10 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400'

export function FootballMatchesPage({
  isLoading,
  isEmpty,
  filters,
  rows,
  showActions,
  canCreate,
  emptyMessage,
  onCreate,
  onEdit,
  onDelete,
}: FootballMatchesPageProps) {
  const widthIndex = showActions ? 1 : 0

  return (
    <section className="flex flex-col gap-6">
      <div className="flex animate-fade-up flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[36px] font-semibold tracking-[-.02em] text-ink">
          {es.footballMatches}
        </h2>
        {canCreate ? (
          <Button onClick={onCreate} className="gap-2 pl-[18px] pr-[22px]">
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            {es.createMatch}
          </Button>
        ) : null}
      </div>

      {/* Stacks above the table so open dropdowns are never covered. */}
      <div className="relative z-20 flex flex-wrap items-center gap-2.5">
        {filters.map((filter) => (
          <FilterSelect
            key={filter.key}
            label={filter.label}
            value={filter.value}
            options={filter.options}
            onChange={filter.onChange}
          />
        ))}
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : isEmpty || rows.length === 0 ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {isEmpty ? emptyMessage : es.matchesNoResults}
        </p>
      ) : (
        // relative: keeps the sr-only header inside the scroll area, otherwise it widens the page on mobile.
        <div className="relative overflow-x-auto overflow-y-hidden rounded-[28px] border border-app-border bg-app-surface p-2 shadow-card">
          <table
            className={clsx(
              'w-full table-fixed border-separate border-spacing-0',
              showActions ? 'min-w-[800px]' : 'min-w-[680px]',
            )}
          >
            <colgroup>
              {BASE_COLUMNS.map((col) => (
                <col key={col.label} className={col.widths[widthIndex]} />
              ))}
              {showActions ? <col className={ACTIONS_WIDTH} /> : null}
            </colgroup>
            <thead>
              <tr>
                {BASE_COLUMNS.map((col, index) => (
                  <th
                    key={col.label}
                    scope="col"
                    className={clsx(
                      'bg-app-hover px-1 py-3 text-xs font-bold uppercase tracking-[.04em] text-ink-muted',
                      col.align === 'right' ? 'text-right' : 'text-left',
                      index === 0 && 'rounded-l-[20px] pl-3.5',
                      index === BASE_COLUMNS.length - 1 && !showActions && 'rounded-r-[20px] pr-3.5',
                    )}
                  >
                    {col.label}
                  </th>
                ))}
                {showActions ? (
                  <th scope="col" className="rounded-r-[20px] bg-app-hover px-1 py-3 pr-3.5">
                    <span className="sr-only">{es.actions}</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {/* Keyed by position, not by match: filtering/sorting would otherwise move DOM nodes
                  and replay the entrance animation on only some rows. */}
              {rows.map((row, index) => (
                <tr
                  key={index}
                  className="group animate-fade-up-row"
                  style={{ animationDelay: `${Math.min(index, MAX_STAGGERED_ROWS) * STAGGER_MS}ms` }}
                >
                  <td className={clsx(CELL, TEXT_CELL, 'rounded-l-[18px] pl-3.5 text-ink')}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar initials={row.initials} toneClass={row.toneClass} imageUrl={row.photoUrl} size={32} />
                      <span className="truncate font-semibold">{row.displayName}</span>
                    </div>
                  </td>
                  <td className={clsx(CELL, TEXT_CELL, 'text-ink-secondary')}>{row.dateLabel}</td>
                  <td className={clsx(CELL, TEXT_CELL)}>
                    <span
                      className={clsx(
                        'inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold',
                        row.resultClass,
                      )}
                    >
                      {row.resultLabel}
                    </span>
                  </td>
                  <td className={clsx(CELL, 'py-2 text-right font-display text-lg font-semibold text-ink')}>{row.goals}</td>
                  <td className={clsx(CELL, TEXT_CELL, !showActions && 'rounded-r-[18px] pr-3.5')}>
                    {row.stadium ? (
                      <span
                        title={row.stadium}
                        className="inline-flex h-7 max-w-full items-center rounded-full bg-app-hover px-3 text-[13px] text-ink-secondary"
                      >
                        <span className="truncate">{row.stadium}</span>
                      </span>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  {showActions ? (
                    <td className={clsx(CELL, 'rounded-r-[18px] py-1.5 pr-3')}>
                      {row.canManage ? (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            aria-label={es.editMatch}
                            title={es.editMatch}
                            onClick={() => onEdit(row.match)}
                            className={clsx(ACTION, 'text-ink-muted hover:bg-primary-50 hover:text-primary-700')}
                          >
                            <Pencil size={17} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={es.deleteAction}
                            title={es.deleteAction}
                            onClick={() => onDelete(row.match)}
                            className={clsx(ACTION, 'text-error hover:bg-error-bg')}
                          >
                            <Trash2 size={17} aria-hidden="true" />
                          </button>
                        </div>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
