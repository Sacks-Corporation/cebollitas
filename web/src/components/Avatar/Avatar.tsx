import type { ReactNode } from 'react'
import clsx from 'clsx'

export type AvatarSize = 26 | 28 | 30 | 32 | 38 | 80

export type AvatarProps = {
  initials: string
  toneClass: string
  size: AvatarSize
  imageUrl?: string | null
  className?: string
  children?: ReactNode
}

const SIZES: Record<AvatarSize, string> = {
  26: 'h-[26px] w-[26px] rounded-full text-[10.5px]',
  28: 'h-7 w-7 rounded-full text-[11px]',
  30: 'h-[30px] w-[30px] rounded-full text-[11px]',
  32: 'h-8 w-8 rounded-[12px] text-[11.5px]',
  38: 'h-[38px] w-[38px] rounded-[14px] text-[13px]',
  80: 'h-20 w-20 rounded-[26px] font-display text-[28px] sm:h-24 sm:w-24 sm:rounded-[30px] sm:text-[34px]',
}

/** Avatar with initials. Decorative: the name is always rendered next to it. */
export function Avatar({ initials, toneClass, size, imageUrl, className, children }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'flex shrink-0 items-center justify-center overflow-hidden font-bold',
        SIZES[size],
        // Photos are always round, whatever the size's corner radius.
        imageUrl && '!rounded-full',
        toneClass,
        className,
      )}
    >
      {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full rounded-full object-cover" /> : (children ?? initials)}
    </span>
  )
}
