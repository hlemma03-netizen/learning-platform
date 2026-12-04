import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeAll, describe, expect, it } from 'vitest'

import { AppShell } from '@/app/layouts/AppShell'
import { AuthProvider } from '@/features/auth/AuthProvider'
import type { AuthSession } from '@/features/auth/types'

const studentUser = {
  id: '1',
  email: 'student@example.com',
  firstName: 'Student',
  lastName: 'User',
  role: 'student' as const,
  isActive: true,
}

const studentSession: AuthSession = {
  status: 'authenticated',
  user: studentUser,
}

const teacherSession: AuthSession = {
  status: 'authenticated',
  user: {
    ...studentUser,
    id: '2',
    email: 'teacher@example.com',
    firstName: 'Teacher',
    role: 'teacher',
  },
}

const adminSession: AuthSession = {
  status: 'authenticated',
  user: {
    ...studentUser,
    id: '3',
    email: 'admin@example.com',
    firstName: 'Admin',
    role: 'admin',
  },
}

function renderShell(session: AuthSession = studentSession) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ path: '/app/dashboard', element: <AppShell /> }],
    { initialEntries: ['/app/dashboard'] },
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={session}>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
    }
  }
})

describe('AppShell', () => {
  it('renders student learning navigation', () => {
    renderShell()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Course Catalog' })).toBeInTheDocument()
    expect(screen.getByText('Explore Courses')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My Learning' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'User Management' })).not.toBeInTheDocument()
  })

  it('renders teacher course navigation', () => {
    renderShell(teacherSession)
    expect(screen.getByRole('link', { name: 'My Courses' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My Learning' })).not.toBeInTheDocument()
  })

  it('renders admin management navigation', () => {
    renderShell(adminSession)
    expect(screen.getByRole('link', { name: 'Admin Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'User Management' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Course Management' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Activity' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My Learning' })).not.toBeInTheDocument()
  })

  it('uses soft active styling without the solid brand background', () => {
    renderShell()
    const active = screen.getByRole('link', { name: 'Dashboard' })
    const inactive = screen.getByRole('link', { name: 'Course Catalog' })

    expect(active).toHaveAttribute('aria-current', 'page')
    expect(active).toHaveClass('ui-nav-link-active')
    expect(active).not.toHaveClass('bg-primary', 'text-on-brand')
    expect(active.querySelector('svg')).toHaveClass('text-primary')

    expect(inactive).toHaveClass('ui-nav-link-inactive')
    expect(inactive.querySelector('svg')).toHaveClass('text-muted')
  })

  it('opens mobile navigation as a labelled dialog and closes on Escape', async () => {
    const user = userEvent.setup()
    renderShell()
    const openButton = screen.getByRole('button', { name: 'Open menu' })
    await user.click(openButton)

    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(openButton).toHaveFocus()
  })
})
