import type { ReactNode } from 'react'

import { Avatar, type AvatarSize } from './Avatar'

export type AvatarContainerProps = {
  initials: string
  /** Tailwind background + ink classes, e.g. from `AvatarMember.toneClass`. */
  toneClass: string
  size?: AvatarSize
  className?: string
  /** Replaces the initials (e.g. a check mark). */
  children?: ReactNode
}

export function AvatarContainer({ size = 30, ...props }: AvatarContainerProps) {
  return <Avatar size={size} {...props} />
}
