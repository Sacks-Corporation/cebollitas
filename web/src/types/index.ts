export type RoleCode = 'ADMIN' | 'CEBOLLITAS' | 'FUTBOL'

export type Role = {
  id: RoleCode
  name: string
  description: string | null
}

export type User = {
  id: string
  name: string
  email: string
  roles: RoleCode[]
  nickname?: string | null
  photoId?: string | null
}

export type UserProfileInfo = {
  /** null when the user is not ranked. */
  rank: number | null
  totalRanked: number
  points: number
  attendance: number
  absences: number
  organizations: number
}

export type UserProfile = {
  id: string
  fullName: string
  email: string
  photoId: string | null
  nickname: string | null
  roles: RoleCode[]
  info: UserProfileInfo
}

export type MeResponse = { user: UserProfile }

export type EventType = 'regular' | 'extended' | 'monthly_event' | 'trip' | 'sports_bonus'

export type MatchResult = 'win' | 'loss' | 'draw'

export type Match = {
  id: string
  userId: string
  playerName: string
  nickname?: string | null
  date: string
  result: MatchResult
  goals: number | null
  stadium: string | null
}

export type MatchCreatePayload = {
  result: MatchResult
  goals: number
  stadium: string | null
  date: string
  userId?: string | null
}

export type MatchUpdatePayload = {
  goals: number
  stadium: string | null
  date: string
}

export type PlayerStats = {
  userId: string
  playerName: string
  nickname?: string | null
  photoId?: string | null
  played: number
  won: number
  drawn: number
  lost: number
  goals: number
  winRate: number
}

export type PlayerWorldCups = {
  userId: string
  playerName: string
  nickname?: string | null
  photoId?: string | null
  worldCups: number
}

export type Cancha = 5 | 6 | 7 | 8 | 11
export type CebollitasWinner = 'team1' | 'team2' | 'draw'

export type CebollitasTeam = {
  formation: string
  players: string[]
}

export type CebollitasMatch = {
  id: string
  date: string
  cancha: Cancha
  team1: CebollitasTeam
  team2: CebollitasTeam
  winner: CebollitasWinner
  figura: string | null
  organizerId: string
  organizerName: string
  organizerNickname?: string | null
  organizerPhotoId?: string | null
  creatorId: string
  createdAt: string
  updatedAt: string
}

export type CebollitasMatchPayload = {
  date: string
  cancha: Cancha
  team1: CebollitasTeam
  team2: CebollitasTeam
  winner: CebollitasWinner
  figura: string | null
  organizerId: string
}

export type Event = {
  id: string
  title: string
  description: string
  date: string
  eventType: EventType
  location: string | null
  amount: number | null
  imageUrl: string | null
  imagePosition: string | null
  attendeeIds: string[]
  organizerId: string | null
  creatorId: string
  createdAt: string
  updatedAt: string
}

export type RankingRow = {
  userId: string
  name: string
  nickname?: string | null
  photoId?: string | null
  totalPoints: number
  attendancePercentage: number
  absences: number
}

export type MonthlyEventCard = {
  month: number
  organizerName: string
  event: Event | null
  /** Average of the event's votes as a whole score; absent until the API ships it. */
  generalAverage?: number | null
}

export type UserRef = {
  id: string
  name: string
  nickname?: string | null
  photoId?: string | null
}

export type Trip = {
  id: string
  title: string
  description: string
  startDate: string
  endDate: string
  destinations: string[]
  photos: string[]
  attendeeIds: string[]
  creatorId: string | null
  createdAt: string
  updatedAt: string
}

export type TripPayload = {
  title: string
  description: string
  startDate: string
  endDate: string
  destinations: string[]
  photos: string[]
  attendeeIds: string[]
}

export type MyVote = {
  fun: number
  cost: number
  originality: number
}

export type EventDetail = {
  id: string
  title: string
  description: string
  date: string
  eventType: EventType
  location: string | null
  amount: number | null
  imageUrl: string | null
  imagePosition: string | null
  voteAverage: number | null
  generalAverage: number | null
  voteCount: number
  organizer: UserRef | null
  attendees: UserRef[]
}
