import type { KeyboardEvent, MouseEvent, RefObject } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import { es } from '../../../i18n/es'

export type PhotoLightboxProps = {
  panelRef: RefObject<HTMLDivElement | null>
  title: string
  isClosing: boolean
  src: string
  alt: string
  showControls: boolean
  counterLabel: string
  onPanelKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
  onBackdropClick: (event: MouseEvent<HTMLDivElement>) => void
  onImageClick: (event: MouseEvent<HTMLImageElement>) => void
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}

const BUTTON =
  'absolute grid place-items-center rounded-full text-white outline-none transition-[background-color,transform] duration-[250ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none'

// Below xl the arrows overlap the photo: a dark background keeps them visible on light pictures.
const ARROW = clsx(
  BUTTON,
  'top-1/2 h-[46px] w-[46px] -translate-y-1/2 bg-[rgba(34,50,74,.6)] hover:scale-105 hover:bg-[rgba(34,50,74,.8)] xl:bg-white/[.12] xl:hover:bg-white/[.22]',
)

/** Full-screen photo viewer, above regular modals (z-110) and below toasts (z-120). */
export function PhotoLightbox({
  panelRef,
  title,
  isClosing,
  src,
  alt,
  showControls,
  counterLabel,
  onPanelKeyDown,
  onBackdropClick,
  onImageClick,
  onPrevious,
  onNext,
  onClose,
}: PhotoLightboxProps) {
  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onPanelKeyDown}
      onClick={onBackdropClick}
      className={clsx(
        'fixed inset-0 z-[110] flex items-center justify-center bg-[rgba(20,30,46,.88)] p-6 outline-none',
        isClosing ? 'animate-fade-out-md' : 'animate-fade-in-md',
      )}
    >
      <button
        type="button"
        aria-label={es.close}
        onClick={onClose}
        className={clsx(BUTTON, 'right-[18px] top-[18px] h-11 w-11 bg-white/[.12] hover:rotate-90 hover:bg-white/[.22]')}
      >
        <X size={20} aria-hidden="true" />
      </button>

      {/* Not keyed by photo: the entrance plays only on open. */}
      <div
        className={clsx('h-[min(80dvh,100%)] w-[min(1100px,100%)]', isClosing ? 'animate-modal-card-out' : 'animate-lightbox-in')}
      >
        <img src={src} alt={alt} onClick={onImageClick} className="h-full w-full object-contain" />
      </div>

      {showControls ? (
        <>
          <button
            type="button"
            aria-label={es.previousPhoto}
            onClick={onPrevious}
            className={clsx(ARROW, 'left-[18px]')}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={es.nextPhoto}
            onClick={onNext}
            className={clsx(ARROW, 'right-[18px]')}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
          <span className="pointer-events-none absolute bottom-[22px] left-1/2 inline-flex h-[30px] -translate-x-1/2 items-center rounded-full bg-white/[.14] px-3.5 text-[13px] text-white">
            {counterLabel}
          </span>
        </>
      ) : null}
    </div>,
    document.body,
  )
}
