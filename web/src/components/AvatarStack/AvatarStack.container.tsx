import type { AvatarMember } from '../../lib/avatars'
import { AvatarStack } from './AvatarStack'

export type AvatarStackContainerProps = {
  members: AvatarMember[]
  /** Total people; the ones beyond `max` are summed up in a "+N" bubble. */
  total: number
  max?: number
  className?: string
}

export function AvatarStackContainer({ members, total, max = 4, className }: AvatarStackContainerProps) {
  const shown = members.slice(0, max)
  return <AvatarStack members={shown} extra={Math.max(0, total - shown.length)} className={className} />
}
