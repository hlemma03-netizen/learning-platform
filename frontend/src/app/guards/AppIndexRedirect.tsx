import { Navigate } from 'react-router'

import { getDashboardPath } from '@/features/auth/dashboard'
import { useAuth } from '@/features/auth/session'

export function AppIndexRedirect() {
  const { user } = useAuth()
  return <Navigate to={getDashboardPath(user?.role)} replace />
}
