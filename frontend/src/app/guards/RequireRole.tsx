import { Navigate, Outlet, useLocation } from 'react-router'

import { LoadingState } from '@/components/ui/LoadingState'
import { getDashboardPath } from '@/features/auth/dashboard'
import { useAuth } from '@/features/auth/session'
import type { UserRole } from '@/features/auth/types'

interface RequireRoleProps {
  allowedRoles: UserRole[]
}

export function RequireRole({ allowedRoles }: RequireRoleProps) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'initializing') {
    return <LoadingState label="Checking session" />
  }

  if (status === 'unauthenticated' || !user) {
    const redirect = `${location.pathname}${location.search}`
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirect)}`}
        replace
      />
    )
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return <Outlet />
}
