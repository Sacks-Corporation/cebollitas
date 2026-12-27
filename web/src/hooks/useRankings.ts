import { useQuery } from '@tanstack/react-query'

import { useYear } from '../contexts/YearContext'
import { api, withYear } from '../services/api'
import type { RankingRow } from '../types'
import { qk } from './queryKeys'

export function useRankings() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.rankings.list(year),
    queryFn: () => api.get<RankingRow[]>('/api/rankings', withYear(year)).then((res) => res.data),
  })
}
