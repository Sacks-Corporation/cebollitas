import type { User } from '../types'

export type AvatarMember = {
  id: string
  /** Full name (use it for matching, never for display). */
  name: string
  /** Nickname when set, otherwise the full name. */
  displayName: string
  /** Profile photo (data URL) or null. */
  photoUrl: string | null
  initials: string
  /** Tailwind classes for the avatar background and ink. */
  toneClass: string
}

// Full class names so Tailwind can see them statically.
export const AVATAR_STYLES: Record<number, string> = {
  1: 'bg-avatar-1-bg text-avatar-1-ink',
  2: 'bg-avatar-2-bg text-avatar-2-ink',
  3: 'bg-avatar-3-bg text-avatar-3-ink',
  4: 'bg-avatar-4-bg text-avatar-4-ink',
  5: 'bg-avatar-5-bg text-avatar-5-ink',
  6: 'bg-avatar-6-bg text-avatar-6-ink',
}

/** Neutral tone for placeholders ("no organizer", "+N", unknown users). */
export const NEUTRAL_AVATAR_STYLE = 'bg-app-surface-muted text-ink-label'

const TONE_COUNT = 6

/** Nickname when set (trimmed, non-empty), otherwise the full name. */
export function displayNameOf({ name, nickname }: { name: string; nickname?: string | null }): string {
  const trimmed = nickname?.trim()
  return trimmed ? trimmed : name
}

/** Photo URL when set (trimmed, non-empty), otherwise null. */
export function photoUrlOf(photoId?: string | null): string | null {
  return photoId?.trim() ? photoId : null
}

/** First letter of the first two words, uppercased. */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

/** Tone (1-6) for the n-th user of the users list; the same user always gets the same color. */
export function avatarTone(index: number): number {
  return (index % TONE_COUNT) + 1
}

/** Maps every user id to its avatar data. The tone comes from the index in the list. */
export function buildMemberMap(users: User[]): Map<string, AvatarMember> {
  return new Map(
    users.map((user, index) => {
      const displayName = displayNameOf(user)
      return [
        user.id,
        {
          id: user.id,
          name: user.name,
          displayName,
          photoUrl: photoUrlOf(user.photoId),
          initials: initialsOf(displayName),
          toneClass: AVATAR_STYLES[avatarTone(index)],
        },
      ]
    }),
  )
}

/** Looks a user up without crashing on ids that are not in the list. */
export function memberFor(
  members: Map<string, AvatarMember>,
  id: string,
  fallbackName = '',
  fallbackNickname?: string | null,
  fallbackPhotoId?: string | null,
): AvatarMember {
  const displayName = displayNameOf({ name: fallbackName, nickname: fallbackNickname })
  return (
    members.get(id) ?? {
      id,
      name: fallbackName,
      displayName,
      photoUrl: photoUrlOf(fallbackPhotoId),
      initials: displayName ? initialsOf(displayName) : '?',
      toneClass: NEUTRAL_AVATAR_STYLE,
    }
  )
}
