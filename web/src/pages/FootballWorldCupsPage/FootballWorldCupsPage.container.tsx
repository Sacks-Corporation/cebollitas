import { useMemo } from 'react'

import { useWorldCups } from '../../hooks/useMatches'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap, memberFor } from '../../lib/avatars'
import { FootballWorldCupsPage } from './FootballWorldCupsPage'

export function FootballWorldCupsPageContainer() {
  const { data: worldCups = [], isLoading: worldCupsLoading } = useWorldCups()
  const { data: users = [], isLoading: usersLoading } = useUsers()

  const members = useMemo(() => buildMemberMap(users), [users])

  // Keep the order the API returns (it has its own tie-break rule).
  const rows = worldCups.map((row, index) => {
    const member = memberFor(members, row.userId, row.playerName)
    return {
      userId: row.userId,
      position: index + 1,
      name: row.playerName,
      initials: member.initials,
      toneClass: member.toneClass,
      worldCups: row.worldCups,
    }
  })

  return <FootballWorldCupsPage isLoading={worldCupsLoading || usersLoading} isEmpty={worldCups.length === 0} rows={rows} />
}
