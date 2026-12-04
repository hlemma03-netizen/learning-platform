import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { AuthProvider } from '@/features/auth/AuthProvider'
import { defaultAuthSession, useAuth } from '@/features/auth/session'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { findCall, mockApi } from '@/test/apiMock'

const profileResponse = {
  id: '55555555-5555-4555-8555-555555555555',
  email: 'student@example.com',
  first_name: 'Student',
  last_name: 'User',
  role: 'student',
  is_active: true,
}

function SessionProbe() {
  const { status, user } = useAuth()
  return <div data-testid="session-state">{`${status}:${user?.firstName ?? ''}`}</div>
}

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={defaultAuthSession}>
        <ProfilePage />
        <SessionProbe />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
})

describe('ProfilePage', () => {
  it('loads the profile and saves name changes', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: profileResponse }),
      },
      {
        method: 'PATCH',
        url: '/auth/me',
        respond: () => ({
          data: { ...profileResponse, first_name: 'Updated' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderProfile()

    expect(await screen.findByDisplayValue('Student')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('student@example.com')

    await user.clear(screen.getByLabelText('First name'))
    await user.type(screen.getByLabelText('First name'), 'Updated')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))

    expect(await screen.findByText('Profile updated.')).toBeInTheDocument()
    expect(findCall(api.calls, 'PATCH', '/auth/me')?.data).toEqual({
      first_name: 'Updated',
      last_name: 'User',
    })
    expect(screen.getByTestId('session-state')).toHaveTextContent(
      'authenticated:Updated',
    )
  })

  it('allows name updates when the stored email does not match the form pattern', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: { ...profileResponse, email: 'legacy-email' } }),
      },
      {
        method: 'PATCH',
        url: '/auth/me',
        respond: () => ({
          data: { ...profileResponse, email: 'legacy-email', first_name: 'Updated' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderProfile()

    expect(await screen.findByDisplayValue('Student')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('First name'))
    await user.type(screen.getByLabelText('First name'), 'Updated')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))

    expect(await screen.findByText('Profile updated.')).toBeInTheDocument()
    expect(findCall(api.calls, 'PATCH', '/auth/me')?.data).toEqual({
      first_name: 'Updated',
      last_name: 'User',
    })
  })

  it('validates password fields and shows conflict errors inline', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: profileResponse }),
      },
      {
        method: 'PATCH',
        url: '/auth/me/password',
        respond: () => ({
          status: 400,
          data: { detail: 'Current password is incorrect' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderProfile()
    expect(await screen.findByLabelText('Current password')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Current password'), 'old-password')
    await user.type(screen.getByLabelText('New password'), 'short')
    await user.type(screen.getByLabelText('Confirm password'), 'short')
    await user.click(screen.getByRole('button', { name: 'Change password' }))

    expect(
      screen.getByText('New password must be at least 12 characters.'),
    ).toBeInTheDocument()

    await user.clear(screen.getByLabelText('New password'))
    await user.type(screen.getByLabelText('New password'), 'new-password')
    await user.clear(screen.getByLabelText('Confirm password'))
    await user.type(screen.getByLabelText('Confirm password'), 'new-password')
    await user.click(screen.getByRole('button', { name: 'Change password' }))

    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'PATCH', '/auth/me/password')?.data,
    ).toEqual({
      current_password: 'old-password',
      new_password: 'new-password',
    })
  })

  it('clears the client session after a successful password change', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: profileResponse }),
      },
      {
        method: 'PATCH',
        url: '/auth/me/password',
        respond: () => ({ data: { message: 'Password changed successfully' } }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderProfile()
    expect(await screen.findByLabelText('Current password')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Current password'), 'old-password')
    await user.type(screen.getByLabelText('New password'), 'new-password-123')
    await user.type(screen.getByLabelText('Confirm password'), 'new-password-123')
    await user.click(screen.getByRole('button', { name: 'Change password' }))

    expect(
      await screen.findByText('Password changed. Sign in again with your new password.'),
    ).toBeInTheDocument()
    expect(screen.getByTestId('session-state')).toHaveTextContent(
      'unauthenticated:',
    )
    expect(
      findCall(api.calls, 'PATCH', '/auth/me/password')?.data,
    ).toEqual({
      current_password: 'old-password',
      new_password: 'new-password-123',
    })
  })

  it('shows a load error and retries', async () => {
    let fail = true
    const api = mockApi([
      {
        method: 'GET',
        url: '/auth/me',
        respond: () =>
          fail
            ? { status: 404, data: { detail: 'Profile unavailable' } }
            : { data: profileResponse },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderProfile()

    expect(await screen.findByText('Profile unavailable')).toBeInTheDocument()
    fail = false
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByLabelText('First name')).toHaveValue('Student')
  })
})
