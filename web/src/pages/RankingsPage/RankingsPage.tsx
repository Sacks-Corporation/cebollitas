import { es } from '../../i18n/es'
import { AVATAR_STYLES } from '../../lib/avatars'
import { PageSpinner } from '../../components/Spinner'

export type PodiumEntry = {
  userId: string
  name: string
  initials: string
  photoUrl: string | null
  points: number
  attendance: number
  absences: number
  place: number
  medal: 'gold' | 'silver' | 'bronze'
}

export type RankingListEntry = {
  userId: string
  name: string
  initials: string
  photoUrl: string | null
  points: number
  attendance: number
  absences: number
  position: number
  avatar: number
}

export type RankingsPageProps = {
  isLoading: boolean
  isEmpty: boolean
  emptyMessage: string
  podium: PodiumEntry[]
  rest: RankingListEntry[]
}

// Full class names so Tailwind can see them statically.
const MEDAL_STYLES = {
  gold: { card: 'podium-gold', bar: 'podium-bar-gold', ink: 'text-podium-gold-ink' },
  silver: { card: 'podium-silver', bar: 'podium-bar-silver', ink: 'text-podium-silver-ink' },
  bronze: { card: 'podium-bronze', bar: 'podium-bar-bronze', ink: 'text-podium-bronze-ink' },
} as const

const STAGGER_MS = 55

function PodiumCard({ entry, index }: { entry: PodiumEntry; index: number }) {
  const style = MEDAL_STYLES[entry.medal]

  return (
    <li
      className={`${style.card} relative flex animate-fade-up-lg flex-col gap-[18px] overflow-hidden rounded-[28px] border border-app-surface/80 p-[22px] transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1`}
      style={{ animationDelay: `${index * STAGGER_MS}ms` }}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-[30px] items-center rounded-full bg-app-surface/75 px-3 font-display text-sm font-semibold ${style.ink}`}
        >
          {entry.place}
          {es.rankingPlaceSuffix}
        </span>
        <span
          aria-hidden="true"
          className={`flex h-12 w-12 items-center justify-center overflow-hidden ${entry.photoUrl ? 'rounded-full' : 'rounded-[18px]'} bg-app-surface/70 font-display font-semibold ${style.ink}`}
        >
          {entry.photoUrl ? <img src={entry.photoUrl} alt="" className="h-full w-full rounded-full object-cover" /> : entry.initials}
        </span>
      </div>

      <div className="min-w-0">
        <p className="truncate text-base font-semibold text-ink">{entry.name}</p>
        <p className="mt-0.5 flex items-baseline gap-1.5">
          <span className="font-display text-[44px] font-semibold leading-[1.05] tracking-[-.03em] text-ink">
            {entry.points}
          </span>
          <span className="text-[13px] text-ink-label">{es.rankingPointsUnit}</span>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-[13px] text-ink-secondary">
          <span>
            {es.rankingAttendance} {entry.attendance}%
          </span>
          <span>
            {entry.absences} {es.rankingAbsencesUnit}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`${es.rankingAttendance} ${entry.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={entry.attendance}
          className="h-2 overflow-hidden rounded-full bg-app-surface/70"
        >
          <div
            className={`${style.bar} h-full origin-left animate-grow-x-lg rounded-full`}
            style={{ width: `${entry.attendance}%`, animationDelay: `${300 + index * 90}ms` }}
          />
        </div>
      </div>
    </li>
  )
}

function RankingRow({ entry, index }: { entry: RankingListEntry; index: number }) {
  return (
    <li
      className="grid animate-fade-up grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-[20px] px-3.5 py-3 transition-colors duration-[250ms] hover:bg-app-hover sm:grid-cols-[36px_minmax(0,1fr)_minmax(140px,220px)_64px] sm:gap-4"
      style={{ animationDelay: `${(index + 3) * STAGGER_MS}ms` }}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-app-chip text-[13px] font-semibold text-ink-label">
        {entry.position}
      </span>

      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={`${AVATAR_STYLES[entry.avatar]} flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden ${entry.photoUrl ? 'rounded-full' : 'rounded-[14px]'} text-[13px] font-bold`}
        >
          {entry.photoUrl ? <img src={entry.photoUrl} alt="" className="h-full w-full rounded-full object-cover" /> : entry.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-ink">{entry.name}</p>
          <p className="text-[12.5px] text-ink-muted">
            <span className="sm:hidden">{entry.attendance}% · </span>
            {entry.absences} {es.rankingAbsencesUnit}
          </p>
        </div>
      </div>

      <div className="hidden items-center gap-2.5 sm:flex">
        <div
          role="progressbar"
          aria-label={`${es.rankingAttendance} ${entry.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={entry.attendance}
          className="h-2 flex-1 overflow-hidden rounded-full bg-app-surface-muted"
        >
          <div
            className="rank-bar h-full origin-left animate-grow-x rounded-full"
            style={{ width: `${entry.attendance}%`, animationDelay: `${400 + index * STAGGER_MS}ms` }}
          />
        </div>
        <span className="w-9 text-right text-[13px] text-ink-secondary">{entry.attendance}%</span>
      </div>

      <span className="text-right font-display text-xl font-semibold text-ink">{entry.points}</span>
    </li>
  )
}

export function RankingsPage({ isLoading, isEmpty, emptyMessage, podium, rest }: RankingsPageProps) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="animate-fade-up font-display text-[36px] font-semibold tracking-[-.02em] text-ink">
        {es.rankings}
      </h2>

      {isLoading ? (
        <PageSpinner />
      ) : isEmpty ? (
        <p className="animate-fade-in rounded-[28px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface px-6 py-12 text-center text-ink-muted">
          {emptyMessage}
        </p>
      ) : (
        <>
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            {podium.map((entry, index) => (
              <PodiumCard key={entry.userId} entry={entry} index={index} />
            ))}
          </ol>

          {rest.length > 0 ? (
            <ol
              start={4}
              className="flex flex-col rounded-[28px] border border-app-border bg-app-surface p-2 shadow-card"
            >
              {rest.map((entry, index) => (
                <RankingRow key={entry.userId} entry={entry} index={index} />
              ))}
            </ol>
          ) : null}
        </>
      )}
    </section>
  )
}
