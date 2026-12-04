import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithRouter } from '@/test/testUtils'

const studentSession = {
  status: 'authenticated' as const,
  user: {
    id: '1',
    email: 'student@example.com',
    firstName: 'Student',
    lastName: 'User',
    role: 'student' as const,
    isActive: true,
  },
}

const adminSession = {
  status: 'authenticated' as const,
  user: {
    ...studentSession.user,
    id: '2',
    email: 'admin@example.com',
    role: 'admin' as const,
    firstName: 'Admin',
  },
}

describe('route guards', () => {
  it('redirects unauthenticated users to login', () => {
    renderWithRouter('/app/dashboard', { status: 'unauthenticated', user: null })
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows loading state while the session is initializing', () => {
    renderWithRouter('/app/dashboard', { status: 'initializing', user: null })
    expect(screen.getByRole('status')).toHaveTextContent('Checking session...')
  })

  it('allows authenticated users to access dashboard', () => {
    renderWithRouter('/app/dashboard', studentSession)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('redirects unauthorized roles to their own dashboard', () => {
    renderWithRouter('/app/admin/users', studentSession)
    expect(screen.getByRole('heading', { name: 'Course Catalog' })).toBeInTheDocument()
  })

  it('allows authorized role access', () => {
    renderWithRouter('/app/admin/users', adminSession)
    expect(screen.getByRole('heading', { name: 'User Management' })).toBeInTheDocument()
  })

  it('redirects authenticated users away from login', () => {
    renderWithRouter('/login', studentSession)
    expect(screen.getByRole('heading', { name: 'Course Catalog' })).toBeInTheDocument()
  })

  it('handles unknown roles safely', () => {
    const invalidSession = {
      status: 'authenticated' as const,
      user: {
        ...studentSession.user,
        role: 'unknown' as never,
      },
    }
    renderWithRouter('/app/admin/users', invalidSession)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })
})
