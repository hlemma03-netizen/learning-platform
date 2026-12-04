import { describe, expect, it } from 'vitest'

import { getDashboardPath, getSafeReturnPath } from './dashboard'

describe('auth navigation helpers', () => {
  it('maps backend roles to their dashboards', () => {
    expect(getDashboardPath('student')).toBe('/app/student/catalog')
    expect(getDashboardPath('teacher')).toBe('/app/teacher/courses')
    expect(getDashboardPath('admin')).toBe('/app/admin')
    expect(getDashboardPath(undefined)).toBe('/app/dashboard')
  })

  it('only allows safe internal return paths', () => {
    expect(getSafeReturnPath('/app/profile?tab=history')).toBe(
      '/app/profile?tab=history',
    )
    expect(getSafeReturnPath('https://example.com')).toBeNull()
    expect(getSafeReturnPath('//example.com')).toBeNull()
    expect(getSafeReturnPath('/login')).toBeNull()
    expect(getSafeReturnPath('/register?next=%2Fapp')).toBeNull()
    expect(getSafeReturnPath(null)).toBeNull()
  })
})
