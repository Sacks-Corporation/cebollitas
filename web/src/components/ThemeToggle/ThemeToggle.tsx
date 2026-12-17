import { Moon, Sun } from 'lucide-react'

export type ThemeToggleProps = {
  isDark: boolean
  label: string
  onToggle: () => void
}

export function ThemeToggle({ isDark, label, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      className="flex h-10 w-10 shrink-0 lg:h-[38px] lg:w-[38px] items-center justify-center rounded-full border border-app-border-strong bg-app-hover text-primary-500 transition duration-300 hover:-rotate-[20deg] hover:bg-primary-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  )
}
