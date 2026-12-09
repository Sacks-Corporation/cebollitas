import { useQuery } from '@tanstack/react-query'

import { api } from '../services/api'
import { qk } from './queryKeys'

type AdminMe = { isAdmin: boolean; email: string }

export function useAdminMe(enabled: boolean) {
  return useQuery({
    queryKey: qk.admin.me,
    queryFn: () => api.get<AdminMe>('/api/admin/me').then((res) => res.data),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}
