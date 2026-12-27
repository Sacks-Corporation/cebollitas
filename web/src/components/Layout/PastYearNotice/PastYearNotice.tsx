import { Lock } from 'lucide-react'

export type PastYearNoticeProps = {
  message: string
  actionLabel: string
  onBack: () => void
}

export function PastYearNotice({ message, actionLabel, onBack }: PastYearNoticeProps) {
  return (
    <div className="mx-auto mt-2 flex max-w-[1152px] animate-fade-in items-center justify-between gap-2 rounded-[22px] border border-warning/30 bg-warning-bg py-0.5 pl-4 pr-1 text-[13px] font-semibold text-warning-ink shadow-xs">
      <p role="status" className="flex min-w-0 items-center gap-2">
        <Lock size={15} aria-hidden="true" className="shrink-0" />
        {message}
      </p>
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 shrink-0 rounded-full px-3 underline underline-offset-2 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        {actionLabel}
      </button>
    </div>
  )
}
