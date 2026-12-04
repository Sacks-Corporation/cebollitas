import type { ComponentPropsWithRef } from 'react'
import clsx from 'clsx'
import { Loader2 } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant: ButtonVariant
  isLoading: boolean
  loadingLabel: string
}

const BASE =
  'inline-flex h-[46px] items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-200 text-primary-900 shadow-[0_8px_20px_rgba(111,163,214,.28)] hover:-translate-y-0.5 hover:bg-primary-300 hover:shadow-[0_12px_26px_rgba(111,163,214,.36)]',
  secondary: 'border-[1.5px] border-app-border-strong bg-white text-ink-secondary hover:bg-[#F4F8FC]',
  danger:
    'bg-error text-white shadow-[0_8px_20px_rgba(194,86,107,.28)] hover:-translate-y-0.5 hover:bg-[#A9475A] hover:shadow-[0_12px_26px_rgba(194,86,107,.36)]',
}

export function Button({ variant, isLoading, loadingLabel, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={clsx(BASE, VARIANTS[variant], className)}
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
