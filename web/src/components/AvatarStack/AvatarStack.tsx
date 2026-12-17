import clsx from 'clsx'

import type { AvatarMember } from '../../lib/avatars'
import { NEUTRAL_AVATAR_STYLE } from '../../lib/avatars'

export type AvatarStackProps = {
  members: AvatarMember[]
  extra: number
  className?: string
}

const BUBBLE =
  '-ml-2 flex h-[30px] w-[30px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-app-surface text-[11px] font-bold first:ml-0'

/** Overlapping avatars with an optional "+N" bubble. Decorative: callers show the count as text. */
export function AvatarStack({ members, extra, className }: AvatarStackProps) {
  return (
    <div aria-hidden="true" className={clsx('flex items-center', className)}>
      {members.map((member) => (
        <span key={member.id} className={clsx(BUBBLE, member.toneClass)}>
          {member.photoUrl ? (
            <img src={member.photoUrl} alt="" className="h-full w-full rounded-full object-cover" />
          ) : (
            member.initials
          )}
        </span>
      ))}
      {extra > 0 ? <span className={clsx(BUBBLE, NEUTRAL_AVATAR_STYLE)}>+{extra}</span> : null}
    </div>
  )
}
