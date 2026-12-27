import clsx from 'clsx'

export type BrandLogoSize = 'sm' | 'lg'

export type BrandLogoProps = {
  size: BrandLogoSize
  showWordmark: boolean
  name: string
  tagline: string
  className?: string
  markClassName?: string
  wordmarkClassName?: string
}

const SIZES: Record<BrandLogoSize, { mark: number; stroke: number; dot: boolean; name: string; tagline: string; gap: string }> = {
  sm: { mark: 32, stroke: 3.2, dot: false, name: 'text-[19px] tracking-[-.02em]', tagline: 'mt-[3px] text-[9px] tracking-[.28em]', gap: 'flex-row gap-2.5' },
  lg: { mark: 76, stroke: 2.4, dot: true, name: 'text-4xl tracking-[-.03em]', tagline: 'mt-1.5 text-[11px] tracking-[.32em]', gap: 'flex-col gap-[26px]' },
}

/** The three offset "onion rings" mark, optionally with the cebollitas/OFICIAL wordmark. */
export function BrandLogo({ size, showWordmark, name, tagline, className, markClassName, wordmarkClassName }: BrandLogoProps) {
  const s = SIZES[size]

  return (
    <div className={clsx('flex items-center', s.gap, className)}>
      <svg
        width={s.mark}
        height={s.mark}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden={showWordmark ? 'true' : undefined}
        role={showWordmark ? undefined : 'img'}
        aria-label={showWordmark ? undefined : name}
        className={markClassName}
      >
        <circle cx="24" cy="24" r="19" className="stroke-ink" strokeWidth={s.stroke} />
        <circle cx="24" cy="25.6" r="13" className="stroke-ink" strokeWidth={s.stroke} />
        <circle cx="24" cy="27.2" r="7" className="stroke-primary-400" strokeWidth={s.stroke} />
        {s.dot ? <circle cx="24" cy="28.4" r="1.8" className="fill-primary-400" /> : null}
      </svg>
      {showWordmark ? (
        <span
          className={clsx('flex flex-col leading-none', size === 'lg' ? 'items-center' : 'items-start', wordmarkClassName)}
        >
          <span className={clsx('font-display font-semibold text-ink', s.name)}>{name}</span>
          <span className={clsx('font-semibold text-ink-muted', s.tagline)}>{tagline}</span>
        </span>
      ) : null}
    </div>
  )
}
