import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, CircleAlert, Info, X } from 'lucide-react'

import { es } from '../i18n/es'

type ToastType = 'success' | 'error' | 'info'
type Toast = { id: number; message: string; type: ToastType }

type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TOAST_DURATION_MS = 3500

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 sm:bottom-5 sm:right-5">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [onDismiss])

  const Icon = toast.type === 'success' ? Check : toast.type === 'info' ? Info : CircleAlert
  const tone =
    toast.type === 'success'
      ? 'bg-success-bg text-[#245E43]'
      : toast.type === 'info'
        ? 'bg-event-monthly-bg text-[#4A3290]'
        : 'bg-error-bg text-avatar-5-ink'

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex animate-toast-in items-center gap-2.5 rounded-[28px] py-3 pl-3 pr-3.5 text-sm font-semibold shadow-[0_16px_40px_rgba(60,90,130,.18)] ${tone}`}
    >
      <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/70">
        <Icon size={15} strokeWidth={2.6} />
      </span>
      <span>{toast.message}</span>
      <button
        type="button"
        aria-label={es.close}
        onClick={onDismiss}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full transition hover:bg-white/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a ToastProvider')
  return ctx
}
