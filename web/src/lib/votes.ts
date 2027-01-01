import type { Event } from '../types'
import { organizerIdsOf } from './organizers'

export const VOTING_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

/** Votes are accepted for 30 days after the event was created. */
export function isVotingOpen(event: Event): boolean {
  return Date.now() - new Date(event.createdAt).getTime() <= VOTING_WINDOW_MS
}

/** Only attendees vote, never an organizer, and only while the window is open. Says nothing about already voted. */
export function canVoteEvent(event: Event, userId: string | undefined): boolean {
  return Boolean(userId) && event.attendeeIds.includes(userId!) && !organizerIdsOf(event).includes(userId!) && isVotingOpen(event)
}
