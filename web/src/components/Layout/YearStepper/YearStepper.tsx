import clsx from 'clsx'
import { ArrowLeft, ArrowRight, type LucideIcon } from 'lucide-react'

export type YearStepDirection = 'next' | 'prev'

export type YearStepperProps = {
  year: number
  /** Side the new number slides in from; null renders it without animation. */
  direction: YearStepDirection | null
  groupLabel: string
  previousLabel: string
  nextLabel: string
  canGoPrevious: boolean
  canGoNext: boolean
  onPrevious: () => void
  onNext: () => void
}

type StepButtonProps = {
  icon: LucideIcon
  label: string
  enabled: boolean
  onClick: () => void
}

// aria-disabled instead of disabled: keyboard focus stays on the button when an end is reached.
// The ::after pseudo-element grows the touch area to 34x44 without changing the visual size.
function StepButton({ icon: Icon, label, enabled, onClick }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!enabled}
      onClick={onClick}
      className={clsx(
        'relative flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-transparent text-podium-gold-ink transition-all duration-200 after:absolute after:-inset-x-0.5 after:-inset-y-[7px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
        enabled ? 'hover:bg-podium-gold-bg' : 'cursor-default opacity-30',
      )}
    >
      <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}

export function YearStepper({
  year,
  direction,
  groupLabel,
  previousLabel,
  nextLabel,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: YearStepperProps) {
  return (
    <div
      role="group"
      aria-label={groupLabel}
      className="flex h-[38px] shrink-0 items-center gap-0.5 rounded-full border border-highlight-border bg-highlight-bg px-1"
    >
      <StepButton icon={ArrowLeft} label={previousLabel} enabled={canGoPrevious} onClick={onPrevious} />
      <span
        aria-live="polite"
        aria-atomic="true"
        className="flex h-6 w-[46px] items-center justify-center overflow-hidden font-display text-base font-semibold text-highlight-ink"
      >
        <span
          key={year}
          className={clsx(
            'block',
            direction === 'next' && 'animate-year-next',
            direction === 'prev' && 'animate-year-prev',
          )}
        >
          {year}
        </span>
      </span>
      <StepButton icon={ArrowRight} label={nextLabel} enabled={canGoNext} onClick={onNext} />
    </div>
  )
}
