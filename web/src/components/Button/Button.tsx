import type { ComponentPropsWithRef } from 'react'
import clsx from 'clsx'
import { Loader2 } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'monthly'
export type ButtonSize = 'md' | 'sm'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant: ButtonVariant
  size: ButtonSize
  isLoading: boolean
  loadingLabel: string
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0'

const SIZES: Record<ButtonSize, string> = {
  md: 'h-[46px] px-5 text-[15px]',
  sm: 'h-[42px] px-4 text-sm',
}

// Height, font and shadow live in these maps (not in className) because clsx does not merge conflicting utilities.
const VARIANTS: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    md: 'bg-primary-200 text-primary-900 shadow-[0_8px_20px_rgba(111,163,214,.28)] hover:-translate-y-0.5 hover:bg-primary-300 hover:shadow-[0_12px_26px_rgba(111,163,214,.36)]',
    sm: 'bg-primary-200 text-primary-900 hover:-translate-y-px hover:bg-primary-300',
  },
  secondary: {
    md: 'border-[1.5px] border-app-border-strong bg-app-surface text-ink-secondary hover:bg-app-hover',
    sm: 'border-[1.5px] border-app-border-strong bg-app-surface text-ink-secondary hover:bg-app-hover',
  },
  danger: {
    md: 'bg-error-solid text-white shadow-[0_8px_20px_rgba(194,86,107,.28)] hover:-translate-y-0.5 hover:bg-error-solid-hover hover:shadow-[0_12px_26px_rgba(194,86,107,.36)]',
    sm: 'bg-error-solid text-white hover:-translate-y-px hover:bg-error-solid-hover',
  },
  monthly: {
    md: 'bg-event-monthly-btn text-event-monthly-btn-ink hover:-translate-y-px hover:bg-event-monthly-btn-hover',
    sm: 'bg-event-monthly-btn text-event-monthly-btn-ink hover:-translate-y-px hover:bg-event-monthly-btn-hover',
  },
}

export function Button({ variant, size, isLoading, loadingLabel, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={clsx(BASE, SIZES[size], VARIANTS[variant][size], className)}
    >
      {isLoading ? (
        <>
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          <span className="sr-only">{loadingLabel}</span>
        </>
      ) : null}
      {children}
    </button>
  )
}
