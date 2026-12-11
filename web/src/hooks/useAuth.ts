import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '../services/api'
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
export function useMe(enabled: boolean) {
  return useQuery({
    queryKey: qk.me,
    queryFn: () => api.get<MeResponse>('/api/users/me').then((res) => res.data),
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

  return useMutation({
    mutationFn: async ({ nickname, photo, removePhoto }: UpdateProfileInput) => {
      const formData = new FormData()
      formData.append(
        'profile',
        JSON.stringify({ ...(nickname !== undefined ? { nickname } : {}), removePhoto: String(removePhoto) }),
      )
      if (photo) formData.append('file', photo)
      const { data } = await api.put<MeResponse>('/api/users/me', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(qk.me, data)
      // Nickname and photo are shown wherever a user appears.
      void queryClient.invalidateQueries({ queryKey: qk.users })
      void queryClient.invalidateQueries({ queryKey: qk.rankings })
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.matches })
      void queryClient.invalidateQueries({ queryKey: qk.cebollitasMatches })
      void queryClient.invalidateQueries({ queryKey: qk.monthlyEvents.all })
    },
  })
}
