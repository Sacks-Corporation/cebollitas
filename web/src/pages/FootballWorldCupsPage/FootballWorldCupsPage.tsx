import { Trophy } from 'lucide-react'

import { es } from '../../i18n/es'
import { Avatar } from '../../components/Avatar'
import { PageSpinner } from '../../components/Spinner'

export type WorldCupRow = {
  userId: string
  position: number
  name: string
  photoUrl: string | null
  initials: string
  toneClass: string
  worldCups: number
}

export type FootballWorldCupsPageProps = {
  isLoading: boolean
  isEmpty: boolean
  emptyMessage: string
  rows: WorldCupRow[]
}

const STAGGER_MS = 55

// Full class names so Tailwind can see them statically.
const POSITION_STYLES: Record<number, string> = {
  1: 'bg-podium-gold-bg text-podium-gold-ink',
  2: 'bg-podium-silver-bg text-podium-silver-ink',
  3: 'bg-podium-bronze-bg text-podium-bronze-ink',
}
const DEFAULT_POSITION_STYLE = 'bg-app-chip text-ink-label'

export function FootballWorldCupsPage({ isLoading, isEmpty, emptyMessage, rows }: FootballWorldCupsPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="animate-fade-up font-display text-[36px] font-semibold tracking-[-.02em] text-ink">
        {es.footballWorldCups}
      </h2>

      {isLoading ? (
        <PageSpinner />
      ) : isEmpty ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {emptyMessage}
        </p>
      ) : (
        <ol className="flex flex-col rounded-[28px] border border-app-border bg-app-surface p-2 shadow-card">
          {rows.map((row, index) => (
            <li
              key={row.userId}
              className="flex animate-fade-up-row items-center gap-3.5 rounded-[20px] px-3.5 py-3 transition-colors duration-[250ms] hover:bg-app-hover"
              style={{ animationDelay: `${index * STAGGER_MS}ms` }}
            >
              <span
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                  POSITION_STYLES[row.position] ?? DEFAULT_POSITION_STYLE
                }`}
              >
                {row.position}
              </span>
              <Avatar initials={row.initials} toneClass={row.toneClass} imageUrl={row.photoUrl} size={38} />
              {/* On mobile the trophies wrap below the name so a player with many does not squash it. */}
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="truncate text-[15px] font-semibold text-ink sm:min-w-0 sm:flex-1">{row.name}</span>
                {row.worldCups > 0 ? (
                  <span aria-hidden="true" className="flex flex-wrap gap-0.5">
                    {Array.from({ length: row.worldCups }, (_, trophy) => (
                      <Trophy key={trophy} size={18} color="#E2A93B" />
                    ))}
                  </span>
                ) : null}
              </div>
              <span className="min-w-[44px] text-right font-display text-[22px] font-semibold text-ink">
                <span className="sr-only">{es.footballWorldCups}: </span>
                {row.worldCups}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
