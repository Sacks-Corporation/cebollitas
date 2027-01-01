import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useYear } from '../contexts/YearContext'
import { withLegacyOrganizer } from '../lib/organizers'
import { api, withYear } from '../services/api'
import type { Event, EventDetail } from '../types'
import { qk, type EventsFilters } from './queryKeys'

function buildQueryString(filters: EventsFilters) {
  const params = new URLSearchParams()
  if (filters.month) params.set('month', filters.month)
  if (filters.type) params.set('type', filters.type)
  if (filters.attendeeId) params.set('attendeeId', filters.attendeeId)
  return params.toString()
}

export function useEvents(filters: EventsFilters = {}) {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.events.list(year, filters),
    queryFn: () =>
      api.get<Event[]>(`/api/events?${buildQueryString(filters)}`, withYear(year)).then((res) => res.data),
  })
}

// Events the authenticated user organized, newest first.
export function useMyEvents() {
  const { selectedYear: year } = useYear()
  return useQuery({
    queryKey: qk.me.events(year),
    queryFn: () => api.get<Event[]>('/api/users/events', withYear(year)).then((res) => res.data),
  })
}

export function useEventDetail(eventId: string | null | undefined) {
  return useQuery({
    queryKey: qk.events.detail(eventId ?? ''),
    queryFn: () => api.get<EventDetail>(`/api/events/${eventId}/detail`).then((res) => res.data),
    enabled: Boolean(eventId),
  })
}

type CreateEventPayload = Omit<
  Event,
  'id' | 'creatorId' | 'createdAt' | 'updatedAt' | 'organizerId' | 'organizerIds'
> & { organizerIds: string[] }

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateEventPayload) => api.post<Event>('/api/events', withLegacyOrganizer(payload)).then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      // Profile stats and "my events" depend on the same data.
      void queryClient.invalidateQueries({ queryKey: qk.me.all })
    },
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateEventPayload }) =>
      api.put<Event>(`/api/events/${id}`, withLegacyOrganizer(payload)).then((res) => res.data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.events.detail(variables.id) })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      // Profile stats and "my events" depend on the same data.
      void queryClient.invalidateQueries({ queryKey: qk.me.all })
    },
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/events/${id}`).then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.events.all })
      void queryClient.invalidateQueries({ queryKey: qk.monthlyEvents.all })
      void queryClient.invalidateQueries({ queryKey: qk.rankings.all })
      // Profile stats and "my events" depend on the same data.
      void queryClient.invalidateQueries({ queryKey: qk.me.all })
    },
  })
}
