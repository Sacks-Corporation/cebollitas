import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

import { Modal } from './Modal'

export type ModalContainerProps = {
  children: ReactNode
  /** Id of the element that titles the dialog. */
  labelledBy: string
  describedBy?: string
  role?: 'dialog' | 'alertdialog'
  isClosing: boolean
  /** Starts the exit animation (see `useModalClose`). */
  onRequestClose: () => void
  /** Blocks every way of closing, e.g. while a save is in flight. */
  closeDisabled?: boolean
  /** Static Tailwind max-width class of the card. */
  maxWidthClass?: string
  /** Static Tailwind animation class of the card entrance. */
  entranceClass?: string
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ModalContainer({
  children,
  labelledBy,
  describedBy,
  role = 'dialog',
  isClosing,
  onRequestClose,
  closeDisabled = false,
  maxWidthClass = 'max-w-[600px]',
  entranceClass = 'animate-modal-card-in',
}: ModalContainerProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const closeRef = useRef({ onRequestClose, closeDisabled })

  useEffect(() => {
    closeRef.current = { onRequestClose, closeDisabled }
  }, [onRequestClose, closeDisabled])

  // Focus in on open, restore on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const preferred = panel?.querySelector<HTMLElement>('[data-autofocus]')
    ;(preferred ?? panel)?.focus({ preventScroll: true })
    return () => {
      if (previous && document.contains(previous)) {
        previous.focus({ preventScroll: true })
      }
    }
  }, [])

  // Lock the page scroll without shifting the layout.
  useEffect(() => {
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) {
      document.body.style.paddingRight = `${scrollbar}px`
    }
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !closeRef.current.closeDisabled) {
        closeRef.current.onRequestClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) {
      return
    }
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null,
    )
    if (items.length === 0) {
      event.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <Modal
      panelRef={panelRef}
      labelledBy={labelledBy}
      describedBy={describedBy}
      role={role}
      isClosing={isClosing}
      maxWidthClass={maxWidthClass}
      entranceClass={entranceClass}
      onBackdropPointerDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onBackdropClick={(event) => {
        // Only a press that started on the backdrop too closes it, so selecting
        // text and releasing outside the card keeps the form open.
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current && !closeDisabled) {
          onRequestClose()
        }
        pressStartedOnBackdrop.current = false
      }}
      onPanelKeyDown={onPanelKeyDown}
    >
      {children}
    </Modal>
  )
}
