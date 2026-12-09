export type StatTileProps = {
  label: string
  value: string
  caption: string
  index: number
}

const STAGGER_MS = 70

export function StatTile({ label, value, caption, index }: StatTileProps) {
  return (
    <li
      className="flex animate-fade-up flex-col gap-1 rounded-[26px] border border-app-border bg-app-surface p-4 shadow-card-sm sm:p-5"
      style={{ animationDelay: `${index * STAGGER_MS}ms` }}
    >
      <span className="text-[13px] font-semibold text-ink-muted">{label}</span>
      <span className="font-display text-[34px] font-semibold leading-none tracking-[-.02em] text-ink">{value}</span>
      <span className="text-[13px] text-ink-muted">{caption}</span>
    </li>
  )
}
