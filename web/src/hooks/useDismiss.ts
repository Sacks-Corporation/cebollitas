import { useEffect, useRef, type RefObject } from 'react'

/**
 * Calls `onDismiss` on a mouse press outside `ref` or on Escape while `isActive`.
 * Escape is captured and stopped, so a parent listening for it (a modal) does
 * not also react: Escape closes only the innermost open popup.
 */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  isActive: boolean,
  onDismiss: (reason: 'outside' | 'escape') => void,
) {
  const onDismissRef = useRef(onDismiss)
  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    if (!isActive) {
      return
    }
    const onMouseDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onDismissRef.current('outside')
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onDismissRef.current('escape')
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [ref, isActive])
}
