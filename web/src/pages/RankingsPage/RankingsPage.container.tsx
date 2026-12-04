import { useRankings } from '../../hooks/useRankings'
import { initialsOf } from '../../lib/avatars'
import { RankingsPage } from './RankingsPage'
import type { PodiumEntry, RankingListEntry } from './RankingsPage'

const PLACES = ['gold', 'silver', 'bronze'] as const
const AVATAR_COUNT = 6

const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

export function RankingsPageContainer() {
  const { data: rows = [], isLoading } = useRankings()

  const podium: PodiumEntry[] = rows.slice(0, 3).map((row, index) => ({
    userId: row.userId,
    name: row.name,
    initials: initialsOf(row.name),
    points: row.totalPoints,
    attendance: clampPercent(row.attendancePercentage),
    absences: row.absences,
    place: index + 1,
    medal: PLACES[index],
  }))

  const rest: RankingListEntry[] = rows.slice(3).map((row, index) => ({
    userId: row.userId,
    name: row.name,
    initials: initialsOf(row.name),
    points: row.totalPoints,
    attendance: clampPercent(row.attendancePercentage),
    absences: row.absences,
    position: index + 4,
    avatar: (index % AVATAR_COUNT) + 1,
  }))

  return <RankingsPage isLoading={isLoading} isEmpty={rows.length === 0} podium={podium} rest={rest} />
}
