import type { ReactNode } from 'react'
import clsx from 'clsx'

export type PitchFieldProps = {
  orientation: 'horizontal' | 'vertical'
  /** Sizing of the field (aspect ratio, min height...). */
  className?: string
  label?: string
  children: ReactNode
}

const LINE = 'absolute border-app-surface/90'

/** Mowed-grass pitch with its markings. Children are positioned by the caller over the whole field. */
export function PitchField({ orientation, className, label, children }: PitchFieldProps) {
  const horizontal = orientation === 'horizontal'

  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={clsx(
        'relative w-full overflow-hidden rounded-[24px]',
        horizontal ? 'pitch-stripes-h' : 'pitch-stripes-v',
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-[4%] rounded-[10px] border-2 border-app-surface/90">
        {horizontal ? (
          <>
            <div className={clsx(LINE, 'bottom-0 left-1/2 top-0 -translate-x-1/2 border-l-2')} />
            <div className={clsx(LINE, 'left-1/2 top-1/2 aspect-square w-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2')} />
            <div className={clsx(LINE, 'left-0 top-[30%] h-[40%] w-[9%] rounded-r-[6px] border-2 border-l-0')} />
            <div className={clsx(LINE, 'right-0 top-[30%] h-[40%] w-[9%] rounded-l-[6px] border-2 border-r-0')} />
          </>
        ) : (
          <>
            <div className={clsx(LINE, 'left-0 right-0 top-1/2 -translate-y-1/2 border-t-2')} />
            <div className={clsx(LINE, 'left-1/2 top-1/2 aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2')} />
            <div className={clsx(LINE, 'left-[30%] top-0 h-[7%] w-[40%] rounded-b-[6px] border-2 border-t-0')} />
            <div className={clsx(LINE, 'bottom-0 left-[30%] h-[7%] w-[40%] rounded-t-[6px] border-2 border-b-0')} />
          </>
        )}
      </div>
      {children}
    </div>
  )
}
