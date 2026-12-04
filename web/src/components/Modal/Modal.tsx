import type { KeyboardEvent, MouseEvent, PointerEvent, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'

export type ModalProps = {
  children: ReactNode
  panelRef: RefObject<HTMLDivElement | null>
  labelledBy: string
  describedBy?: string
  role: 'dialog' | 'alertdialog'
  isClosing: boolean
  maxWidthClass: string
  entranceClass: string
  onBackdropPointerDown: (event: PointerEvent<HTMLDivElement>) => void
  onBackdropClick: (event: MouseEvent<HTMLDivElement>) => void
  onPanelKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

/** Portal + frosted backdrop + rounded card. Sits above the header (z-70) and below toasts (z-120). */
export function Modal({
  children,
  panelRef,
  labelledBy,
  describedBy,
  role,
  isClosing,
  maxWidthClass,
  entranceClass,
  onBackdropPointerDown,
  onBackdropClick,
  onPanelKeyDown,
}: ModalProps) {
  return createPortal(
    <div
      className={clsx(
        'fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(34,50,74,.32)] p-4 backdrop-blur-[6px]',
        isClosing ? 'animate-fade-out-md' : 'animate-fade-in-md',
      )}
      onPointerDown={onBackdropPointerDown}
      onClick={onBackdropClick}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        onKeyDown={onPanelKeyDown}
        className={clsx(
          'flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-[32px] bg-white text-ink shadow-[0_30px_80px_rgba(34,50,74,.28)] outline-none',
          maxWidthClass,
          isClosing ? 'animate-modal-card-out' : entranceClass,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
