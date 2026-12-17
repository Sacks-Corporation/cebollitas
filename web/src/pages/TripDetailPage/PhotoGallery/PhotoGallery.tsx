import clsx from 'clsx'
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react'

import { es } from '../../../i18n/es'

export type PhotoGalleryProps = {
  items: { src: string; alt: string }[]
  activeIndex: number
  counterLabel: string
  onPrevious: () => void
  onNext: () => void
  onSelect: (index: number) => void
  onExpand: () => void
}

const FOCUS = 'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400'

const ARROW = clsx(
  'absolute top-1/2 grid h-[42px] w-[42px] -translate-y-1/2 place-items-center rounded-full bg-app-surface/[.88] text-ink backdrop-blur-[8px] transition-[background-color,transform] duration-200 hover:scale-[1.06] hover:bg-app-surface motion-reduce:transition-none',
  FOCUS,
)

/** Main photo with arrows and counter, plus a thumbnail row. Shows a placeholder when the trip has no photos. */
export function PhotoGallery({ items, activeIndex, counterLabel, onPrevious, onNext, onSelect, onExpand }: PhotoGalleryProps) {
  if (items.length === 0) {
    return (
      <div className="trip-placeholder flex aspect-[4/3] animate-fade-up-xl flex-col items-center justify-center gap-2.5 rounded-[30px] text-event-trip-ink">
        <ImageIcon size={44} strokeWidth={1.5} aria-hidden="true" className="opacity-60" />
        <p className="px-4 text-center text-sm font-medium">{es.tripPhotosEmpty}</p>
      </div>
    )
  }

  const active = items[activeIndex]
  const hasMany = items.length > 1

  return (
    <div className="flex min-w-0 animate-fade-up-xl flex-col gap-2.5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[30px] bg-app-surface-muted">
        <button
          type="button"
          aria-label={es.expandPhoto}
          onClick={onExpand}
          className={clsx('block h-full w-full cursor-zoom-in', FOCUS, 'focus-visible:-outline-offset-4')}
        >
          {/* key: replays the fade on every photo change. */}
          <img key={active.src} src={active.src} alt={active.alt} className="h-full w-full animate-fade-in object-cover" />
        </button>
        {hasMany ? (
          <>
            <button type="button" aria-label={es.previousPhoto} onClick={onPrevious} className={clsx(ARROW, 'left-3')}>
              <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button type="button" aria-label={es.nextPhoto} onClick={onNext} className={clsx(ARROW, 'right-3')}>
              <ChevronRight size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex h-7 items-center rounded-full bg-[var(--scrim)] px-3 text-xs font-semibold text-white">
              {counterLabel}
            </span>
          </>
        ) : null}
      </div>

      {hasMany ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {items.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => onSelect(index)}
              className={clsx(
                'h-[68px] w-24 shrink-0 overflow-hidden rounded-[18px] border-[2.5px] bg-app-surface-muted transition-[opacity,border-color] duration-[250ms] hover:opacity-100 motion-reduce:transition-none',
                FOCUS,
                index === activeIndex ? 'border-primary-400 opacity-100' : 'border-transparent opacity-[.55]',
              )}
            >
              <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
