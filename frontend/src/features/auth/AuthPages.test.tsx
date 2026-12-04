import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { findCall, mockApi, type MockResult } from '@/test/apiMock'
import { renderWithRouter } from '@/test/testUtils'

const backendUser = {
  id: '1',
  email: 'student@example.com',
  first_name: 'Student',
  last_name: 'User',
  role: 'student',
  is_active: true,
}

const tokenResponse = {
  access_token: 'login-token',
  token_type: 'bearer',
}

let restoreApi: () => void = () => undefined

beforeAll(() => {
  installAuthInterceptors()
})

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
})

async function fillLoginForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), 'student@example.com')
  await user.type(screen.getByLabelText('Password'), 'password123')
}

async function fillRegistrationForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('First name'), 'Student')
  await user.type(screen.getByLabelText('Last name'), 'User')
  await user.type(screen.getByLabelText('Email'), 'student@example.com')
  await user.type(screen.getByLabelText('Password'), 'password1234')
}

describe('auth pages', () => {
  it('validates login form before calling the API', async () => {
    const api = mockApi([])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/login')

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Email and password are required.',
    )
    expect(api.calls).toHaveLength(0)
  })

  it('logs in and navigates using the backend role', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({ data: tokenResponse }),
      },
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: backendUser }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/login')

    await fillLoginForm(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Course Catalog' })).toBeInTheDocument(),
    )
    expect(findCall(api.calls, 'POST', '/auth/login')?.data).toEqual({
      email: 'student@example.com',
      password: 'password123',
    })
    expect(findCall(api.calls, 'GET', '/auth/me')?.authorization).toBe(
      'Bearer login-token',
    )
  })

  it('returns to a safe requested destination after login', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({ data: tokenResponse }),
      },
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: backendUser }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/app/profile')

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    await fillLoginForm(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(screen.getByText('/app/profile')).toBeInTheDocument())
  })

  it('shows invalid credential errors without refreshing', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({
          status: 401,
          data: { detail: 'Invalid email or password' },
        }),
      },
      {
        method: 'POST',
        url: '/auth/refresh',
        respond: () => ({ data: tokenResponse }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/login')

    await fillLoginForm(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Invalid email or password',
      ),
    )
    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(0)
  })

  it('prevents duplicate login submissions', async () => {
    let resolveLogin: (result: MockResult) => void = () => undefined
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () =>
          new Promise<MockResult>((resolve) => {
            resolveLogin = resolve
          }),
      },
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: backendUser }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/login')

    await fillLoginForm(user)
    const submit = screen.getByRole('button', { name: 'Sign in' })
    await user.click(submit)
    await user.click(submit)

    expect(api.calls.filter((call) => call.url === '/auth/login')).toHaveLength(1)

    await act(async () => {
      resolveLogin({ data: tokenResponse })
    })
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Course Catalog' })).toBeInTheDocument(),
    )
  })

  it('registers a student and directs to login', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/register',
        respond: () => ({ status: 201, data: backendUser }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/register')

    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument()
    await fillRegistrationForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument(),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Account created. Sign in with your new credentials.',
    )
    expect(findCall(api.calls, 'POST', '/auth/register')?.data).toEqual({
      email: 'student@example.com',
      password: 'password1234',
      first_name: 'Student',
      last_name: 'User',
    })
    expect(findCall(api.calls, 'POST', '/auth/register')?.data).not.toHaveProperty('role')
  })

  it('validates registration before calling the API', async () => {
    const api = mockApi([])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/register')

    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('alert')).toHaveTextContent('All fields are required.')
    expect(api.calls).toHaveLength(0)
  })

  it('rejects passwords shorter than the backend policy', async () => {
    const api = mockApi([])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/register')

    await user.type(screen.getByLabelText('First name'), 'Student')
    await user.type(screen.getByLabelText('Last name'), 'User')
    await user.type(screen.getByLabelText('Email'), 'student@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be at least 12 characters.',
    )
    expect(api.calls).toHaveLength(0)
  })

  it('shows backend registration validation errors', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/register',
        respond: () => ({
          status: 400,
          data: { detail: 'Email already registered' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()
    renderWithRouter('/register')

    await fillRegistrationForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Email already registered',
      ),
    )
  })
})
