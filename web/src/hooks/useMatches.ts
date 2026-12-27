import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useYear } from '../contexts/YearContext'
import { api, withYear } from '../services/api'
import type { Match, MatchCreatePayload, MatchUpdatePayload, PlayerStats, PlayerWorldCups } from '../types'
import { qk } from './queryKeys'

export function useMatches() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.matches.list(year),
    queryFn: () => api.get<Match[]>('/api/matches', withYear(year)).then((res) => res.data),
  })
}

export function useMatchStats() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.matches.stats(year),
    queryFn: () => api.get<PlayerStats[]>('/api/matches/stats', withYear(year)).then((res) => res.data),
  })
}

export function useWorldCups() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.matches.worldCups(year),
    queryFn: () => api.get<PlayerWorldCups[]>('/api/matches/world-cups', withYear(year)).then((res) => res.data),
  })
}

export function useCreateMatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: MatchCreatePayload) => api.post<Match>('/api/matches', payload).then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.matches.all })
    },
  })
}

export function useUpdateMatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: MatchUpdatePayload }) =>
      api.put<Match>(`/api/matches/${id}`, payload).then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.matches.all })
    },
  })
}

export function useDeleteMatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/matches/${id}`).then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.matches.all })
    },
  })
}
