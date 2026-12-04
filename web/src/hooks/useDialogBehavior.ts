import { useEffect, useRef, type KeyboardEvent } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

type Options = {
  /** Starts the exit animation (see `useModalClose`). */
  onRequestClose: () => void
  /** Blocks Escape, e.g. while a save is in flight. */
  closeDisabled?: boolean
}

/**
 * Shared behavior of full-screen dialogs: initial focus (`[data-autofocus]` or the
 * panel) and its restoration, body scroll lock without layout shift, Escape, and a
 * Tab trap. Attach `panelRef` and `onPanelKeyDown` to the dialog panel (tabIndex -1).
 */
export function useDialogBehavior({ onRequestClose, closeDisabled = false }: Options) {
  const panelRef = useRef<HTMLDivElement>(null)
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

  return { panelRef, onPanelKeyDown }
}
