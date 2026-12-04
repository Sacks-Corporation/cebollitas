import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react'

/**
 * Keyboard support for a popup made of `role="option"` buttons: moves focus to
 * the selected option when it opens, arrows/Home/End to move between options,
 * and scrolls the panel into view (useful inside scrollable modals).
 */
export function useListbox(isOpen: boolean) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const panel = panelRef.current
    if (!isOpen || !panel) {
      return
    }
    const target =
      panel.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ??
      panel.querySelector<HTMLElement>('[role="option"]')
    target?.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'nearest' })
    target?.scrollIntoView({ block: 'nearest' })
  }, [isOpen])

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key) || !panelRef.current) {
      return
    }
    const options = Array.from(panelRef.current.querySelectorAll<HTMLElement>('[role="option"]'))
    if (options.length === 0) {
      return
    }
    event.preventDefault()
    const current = options.indexOf(document.activeElement as HTMLElement)
    let next: number
    if (event.key === 'ArrowDown') next = Math.min(options.length - 1, current + 1)
    else if (event.key === 'ArrowUp') next = Math.max(0, current - 1)
    else if (event.key === 'Home') next = 0
    else next = options.length - 1
    options[next].focus()
  }, [])

  return { panelRef, onKeyDown }
}
