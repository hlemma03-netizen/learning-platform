import { Navigate, Outlet, useLocation } from 'react-router'

import { LoadingState } from '@/components/ui/LoadingState'
import { useAuth } from '@/features/auth/session'

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'initializing') {
    return <LoadingState label="Checking session" />
  }

  if (status === 'unauthenticated') {
    const redirect = `${location.pathname}${location.search}`
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirect)}`}
        replace
      />
    )
  }

  return <Outlet />
}
