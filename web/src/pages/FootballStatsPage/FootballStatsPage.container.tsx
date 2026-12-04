import { useMemo, useState } from 'react'

import { useMatchStats } from '../../hooks/useMatches'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap, memberFor } from '../../lib/avatars'
import { formatPercent } from '../../lib/format'
import { FootballStatsPage } from './FootballStatsPage'
import type { SortDir, SortKey, StatsRow, WinRateTier } from './FootballStatsPage'

function tierOf(winRate: number): WinRateTier {
  if (winRate >= 60) return 'high'
  if (winRate >= 40) return 'medium'
  return 'low'
}

export function FootballStatsPageContainer() {
  const { data: stats = [], isLoading: statsLoading } = useMatchStats()
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const [sortKey, setSortKey] = useState<SortKey>('playerName')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const members = useMemo(() => buildMemberMap(users), [users])

  // Same key flips the direction; a new key starts from the top (A-Z for the name).
  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'playerName' ? 'asc' : 'desc')
    }
  }

  const rows = useMemo<StatsRow[]>(() => {
    const sorted = [...stats].sort((a, b) => {
      const cmp =
        sortKey === 'playerName' ? a.playerName.localeCompare(b.playerName) : a[sortKey] - b[sortKey]
      return sortDir === 'asc' ? cmp : -cmp
    })
    return sorted.map((row) => {
      const member = memberFor(members, row.userId, row.playerName)
      return {
        userId: row.userId,
        name: row.playerName,
        initials: member.initials,
        toneClass: member.toneClass,
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goals: row.goals,
        winRateLabel: formatPercent(row.winRate),
        winRateTier: tierOf(row.winRate),
      }
    })
  }, [stats, members, sortKey, sortDir])

  return (
    <FootballStatsPage
      isLoading={statsLoading || usersLoading}
      isEmpty={stats.length === 0}
      rows={rows}
      sortKey={sortKey}
      sortDir={sortDir}
      onSort={handleSort}
    />
  )
}
