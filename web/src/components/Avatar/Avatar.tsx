import type { ReactNode } from 'react'
import clsx from 'clsx'

export type AvatarSize = 26 | 28 | 30

export type AvatarProps = {
  initials: string
  toneClass: string
  size: AvatarSize
  className?: string
  children?: ReactNode
}

const SIZES: Record<AvatarSize, string> = {
  26: 'h-[26px] w-[26px] text-[10.5px]',
  28: 'h-7 w-7 text-[11px]',
  30: 'h-[30px] w-[30px] text-[11px]',
}

/** Round avatar with initials. Decorative: the name is always rendered next to it. */
export function Avatar({ initials, toneClass, size, className, children }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx('grid shrink-0 place-items-center rounded-full font-bold', SIZES[size], toneClass, className)}
    >
      {children ?? initials}
    </span>
  )
}
