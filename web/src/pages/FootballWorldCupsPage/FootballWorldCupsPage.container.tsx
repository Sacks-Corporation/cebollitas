import { useMemo } from 'react'

import { useYear } from '../../contexts/YearContext'
import { useWorldCups } from '../../hooks/useMatches'
import { es } from '../../i18n/es'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap, displayNameOf, initialsOf, memberFor, photoUrlOf } from '../../lib/avatars'
import { FootballWorldCupsPage } from './FootballWorldCupsPage'

export function FootballWorldCupsPageContainer() {
  const { data: worldCups = [], isLoading: worldCupsLoading } = useWorldCups()
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const { selectedYear, isPastYear } = useYear()

  const members = useMemo(() => buildMemberMap(users), [users])

  // Keep the order the API returns (it has its own tie-break rule).
  const rows = worldCups.map((row, index) => {
    const member = memberFor(members, row.userId, row.playerName)
    const name = displayNameOf({ name: row.playerName, nickname: row.nickname })
    return {
      userId: row.userId,
      position: index + 1,
      name,
      photoUrl: photoUrlOf(row.photoId) ?? member.photoUrl,
      initials: initialsOf(name),
      toneClass: member.toneClass,
      worldCups: row.worldCups,
    }
  })

  return (
    <FootballWorldCupsPage
      isLoading={worldCupsLoading || usersLoading}
      isEmpty={worldCups.length === 0}
      emptyMessage={isPastYear ? es.worldCupsEmptyPast.replace('{year}', String(selectedYear)) : es.noData}
      rows={rows}
    />
  )
}
