import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useYear } from '../contexts/YearContext'
import { api, withYear } from '../services/api'
import { qk } from './queryKeys'
import type { MeResponse, User } from '../types'

type LoginResponse = { token: string; user: User }

export function useLoginWithGoogle() {
  return useMutation({
    mutationFn: (googleToken: string) =>
      api.post<LoginResponse>('/api/auth/google', { token: googleToken }).then((res) => res.data),
  })
}

// Profile of the authenticated user (identity, roles and stats). Also refreshes their roles from the backend so a
// session persisted before roles existed — or whose roles changed server-side —
// stays in sync without forcing a re-login.
// `keepPrevious` shows the previous year's profile while another year loads; callers
// must check `isPlaceholderData` before showing year-dependent stats.
export function useMe(enabled: boolean, { keepPrevious = false } = {}) {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.me.profile(year),
    queryFn: () => api.get<MeResponse>('/api/users/me', withYear(year)).then((res) => res.data),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export type UpdateProfileInput = {
  nickname?: string | null
  photo?: File
  removePhoto: boolean
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient()
  const { selectedYear } = useYear()

  return useMutation({
    mutationFn: async ({ nickname, photo, removePhoto }: UpdateProfileInput) => {
      const formData = new FormData()
      formData.append(
        'profile',
        JSON.stringify({ ...(nickname !== undefined ? { nickname } : {}), removePhoto: String(removePhoto) }),
      )
      if (photo) formData.append('file', photo)
      const year = selectedYear
      const { data } = await api.put<MeResponse>('/api/users/me', formData, {
        headers: { ...withYear(year).headers, 'Content-Type': 'multipart/form-data' },
      })
      return { data, year }
    },
    onSuccess: ({ data, year }) => {
      queryClient.setQueryData(qk.me.profile(year), data)
      // Other years' profiles hold the old nickname and photo, and they hydrate the session user.
      queryClient.removeQueries({
        queryKey: qk.me.all,
        type: 'inactive',
        predicate: (query) => query.queryKey[1] === 'profile' && query.queryKey[2] !== year,
      })
      // Nickname and photo are shown wherever a user appears.
      void queryClient.invalidateQueries({ queryKey: qk.users })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.matches.all })
      void queryClient.invalidateQueries({ queryKey: qk.cebollitasMatches.all })
      void queryClient.invalidateQueries({ queryKey: qk.monthlyEvents.all })
    },
  })
}
