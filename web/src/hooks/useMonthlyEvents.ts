import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useYear } from '../contexts/YearContext'
import { api, withYear } from '../services/api'
import type { Event, MonthlyEventCard } from '../types'
import { qk } from './queryKeys'

export function useMonthlyEvents() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.monthlyEvents.cards(year),
    queryFn: () => api.get<MonthlyEventCard[]>('/api/monthly-events', withYear(year)).then((res) => res.data),
  })
}

type MonthlyEventPayload = {
  title: string
  description: string
  date: string
  location: string
  amount: number
  imageUrl: string
  imagePosition: string
  eventType: 'monthly_event'
  organizerId: string | null
  attendeeIds: string[]
}

export function useCreateMonthlyEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      month,
      payload,
      asAdmin,
    }: {
      month: number
      payload: MonthlyEventPayload
      asAdmin: boolean
    }) => {
      const path = asAdmin
        ? `/api/admin/monthly-events/${month}/event`
        : `/api/monthly-events/${month}/event`
      return api.post<Event>(path, payload).then((res) => res.data)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.monthlyEvents.all })
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      // Profile stats and "my events" depend on the same data.
      void queryClient.invalidateQueries({ queryKey: qk.me.all })
    },
  })
}

export function useUpdateMonthlyEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ eventId, payload }: { eventId: string; payload: MonthlyEventPayload }) =>
      api.put<Event>(`/api/monthly-events/${eventId}`, payload).then((res) => res.data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.monthlyEvents.all })
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      // 'all': the detail is not mounted while editing and refetchOnMount is off.
      void queryClient.invalidateQueries({ queryKey: qk.events.detail(variables.eventId), refetchType: 'all' })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      // Profile stats and "my events" depend on the same data.
      void queryClient.invalidateQueries({ queryKey: qk.me.all })
    },
  })
}
