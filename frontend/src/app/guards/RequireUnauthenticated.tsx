import { Navigate, Outlet } from 'react-router'

import { LoadingState } from '@/components/ui/LoadingState'
import { getDashboardPath } from '@/features/auth/dashboard'
import { useAuth } from '@/features/auth/session'

export function RequireUnauthenticated() {
  const { status, user } = useAuth()

  if (status === 'initializing') {
    return <LoadingState label="Checking session" />
  }

  if (status === 'authenticated') {
    return <Navigate to={getDashboardPath(user?.role)} replace />
  }

  return <Outlet />
}
