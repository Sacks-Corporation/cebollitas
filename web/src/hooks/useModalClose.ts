import { useCallback, useEffect, useRef, useState } from 'react'

export const MODAL_EXIT_MS = 220

/**
 * Delays `onClose` so the exit animation can play. Parents mount modals
 * conditionally, so unmounting right away would skip it. `requestClose` is
 * idempotent; under prefers-reduced-motion `onClose` runs immediately.
 */
export function useModalClose(onClose: () => void) {
  const [isClosing, setIsClosing] = useState(false)
  const closingRef = useRef(false)
  const timerRef = useRef<number | undefined>(undefined)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const requestClose = useCallback(() => {
    if (closingRef.current) {
      return
    }
    closingRef.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onCloseRef.current()
      return
    }
    setIsClosing(true)
    timerRef.current = window.setTimeout(() => onCloseRef.current(), MODAL_EXIT_MS)
  }, [])

  return { isClosing, requestClose }
}
