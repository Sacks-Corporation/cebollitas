import { es } from '../../../i18n/es'
import type { RoleCode } from '../../../types'
import { RoleChip } from './RoleChip'

const ROLE_LABELS: Record<RoleCode, string> = {
  ADMIN: es.roleAdmin,
  CEBOLLITAS: es.roleCebollitas,
  FUTBOL: es.roleFutbol,
}

export function RoleChipContainer({ role }: { role: RoleCode }) {
  return <RoleChip role={role} label={ROLE_LABELS[role]} />
}
