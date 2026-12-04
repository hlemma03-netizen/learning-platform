import type { UserRole } from './types'

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  student: '/app/student/catalog',
  teacher: '/app/teacher/courses',
  admin: '/app/admin',
}

export function getDashboardPath(role: UserRole | null | undefined) {
  if (!role || !(role in ROLE_DASHBOARD_PATHS)) {
    return '/app/dashboard'
  }
  return ROLE_DASHBOARD_PATHS[role as UserRole]
}

export function getSafeReturnPath(value: unknown) {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return null
  }
  const pathname = value.split(/[?#]/, 1)[0].toLowerCase()
  if (pathname === '/login' || pathname === '/register') {
    return null
  }
  return value
}
