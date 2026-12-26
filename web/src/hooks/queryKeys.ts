export type EventsFilters = {
  month?: string
  type?: string
  attendeeId?: string
}

export type TripsFilters = {
  month?: string
  attendeeId?: string
}

export const qk = {
  users: ['users'] as const,
  me: {
    all: ['me'] as const,
    profile: (year: number) => ['me', 'profile', year] as const,
    events: (year: number) => ['me', 'events', year] as const,
  },
  matches: {
    all: ['matches'] as const,
    list: (year: number) => ['matches', 'list', year] as const,
    stats: (year: number) => ['matches', 'stats', year] as const,
    worldCups: (year: number) => ['matches', 'world-cups', year] as const,
  },
  cebollitasMatches: {
    all: ['cebollitas-matches'] as const,
    list: (year: number) => ['cebollitas-matches', 'list', year] as const,
  },
  rankings: {
    all: ['rankings'] as const,
    list: (year: number) => ['rankings', 'list', year] as const,
  },
  events: {
    all: ['events'] as const,
    list: (year: number, filters: EventsFilters) => ['events', 'list', year, filters] as const,
    detail: (id: string) => ['events', 'detail', id] as const,
  },
  trips: {
    all: ['trips'] as const,
    lists: ['trips', 'list'] as const,
    list: (year: number, filters: TripsFilters) => ['trips', 'list', year, filters] as const,
    detail: (id: string) => ['trips', 'detail', id] as const,
  },
  monthlyEvents: {
    all: ['monthly-events'] as const,
    cards: (year: number) => ['monthly-events', 'cards', year] as const,
  },
  votes: {
    hasVoted: (eventId: string) => ['votes', 'has-voted', eventId] as const,
    myVote: (eventId: string) => ['votes', 'my-vote', eventId] as const,
  },
  admin: {
    me: ['admin', 'me'] as const,
  },
}
