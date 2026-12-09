import clsx from 'clsx'

import type { RoleCode } from '../../../types'

export type RoleChipProps = {
  role: RoleCode
  label: string
}

// Full class names so Tailwind can see them statically.
const ROLE_STYLES: Record<RoleCode, string> = {
  ADMIN: 'bg-event-monthly-soft text-event-monthly-deep',
  CEBOLLITAS: 'bg-primary-100 text-primary-700',
  FUTBOL: 'bg-success-bg text-success-ink',
}

export function RoleChip({ role, label }: RoleChipProps) {
  return (
    <li className={clsx('inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold', ROLE_STYLES[role])}>
      {label}
    </li>
  )
}
