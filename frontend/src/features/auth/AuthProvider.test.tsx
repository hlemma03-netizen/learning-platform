import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import type { ReactNode } from 'react'
import { StrictMode } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from './accessToken'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './session'
import { SESSION_EXPIRED_EVENT } from './sessionEvents'
import type { AuthSession, AuthUser } from './types'
import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { isApiError } from '@/lib/api/error'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'

const backendUser = {
  id: '1',
  email: 'student@example.com',
  first_name: 'Student',
  last_name: 'User',
  role: 'student',
  is_active: true,
}

const authUser: AuthUser = {
  id: '1',
  email: 'student@example.com',
  firstName: 'Student',
  lastName: 'User',
  role: 'student',
  isActive: true,
}

const authenticationRoutes: MockRoute[] = [
  {
    method: 'POST',
    url: '/auth/refresh',
    respond: () => ({ data: { access_token: 'refreshed-token', token_type: 'bearer' } }),
  },
  {
    method: 'GET',
    url: '/auth/me',
    respond: () => ({ data: backendUser }),
  },
]

let restoreApi: () => void = () => undefined

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
}

function renderAuthHook(session?: AuthSession, strict = false) {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => {
    const providers = (
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialSession={session}>{children}</AuthProvider>
      </QueryClientProvider>
    )
    return strict ? <StrictMode>{providers}</StrictMode> : providers
  }
  return { ...renderHook(() => useAuth(), { wrapper }), queryClient }
}

beforeAll(() => {
  installAuthInterceptors()
})

beforeEach(() => {
  accessTokenStore.clear()
})

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('AuthProvider session lifecycle', () => {
  it('restores a session once with the refresh cookie and validates /me', async () => {
    const api = mockApi(authenticationRoutes)
    restoreApi = api.restore

    const { result } = renderAuthHook(undefined, true)

    await waitFor(() => expect(result.current.status).toBe('authenticated'))
    expect(result.current.user).toEqual(authUser)
    expect(result.current.role).toBe('student')

    const refreshCall = findCall(api.calls, 'POST', '/auth/refresh')
    const meCall = findCall(api.calls, 'GET', '/auth/me')
    expect(refreshCall?.data).toBeUndefined()
    expect(refreshCall?.withCredentials).toBe(true)
    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
    expect(api.calls.filter((call) => call.url === '/auth/me')).toHaveLength(1)
    expect(meCall?.authorization).toBe('Bearer refreshed-token')
  })

  it('becomes unauthenticated when the refresh cookie is invalid', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/refresh',
        respond: () => ({
          status: 401,
          data: { detail: 'Invalid refresh token' },
        }),
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook()

    await waitFor(() => expect(result.current.status).toBe('unauthenticated'))
    expect(result.current.user).toBeNull()
    expect(accessTokenStore.get()).toBeNull()
    expect(findCall(api.calls, 'GET', '/auth/me')).toBeUndefined()
  })

  it('does not retry refresh when /me validation fails', async () => {
    const api = mockApi([
      authenticationRoutes[0],
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ status: 500, data: { detail: 'Server error' } }),
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook()

    await waitFor(() => expect(result.current.status).toBe('unauthenticated'))
    expect(
      api.calls.filter((call) => call.url === '/auth/refresh'),
    ).toHaveLength(1)
    expect(accessTokenStore.get()).toBeNull()
  })

  it('logs in with real credentials and uses the backend role', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({
          data: { access_token: 'login-token', token_type: 'bearer' },
        }),
      },
      {
        method: 'GET',
        url: '/auth/me',
        respond: () => ({ data: backendUser }),
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook({ status: 'unauthenticated', user: null })

    let user: AuthUser | undefined
    await act(async () => {
      user = await result.current.login({
        email: 'student@example.com',
        password: 'password123',
      })
    })

    expect(user).toEqual(authUser)
    expect(result.current.status).toBe('authenticated')
    expect(result.current.role).toBe('student')
    expect(accessTokenStore.get()).toBe('login-token')

    const loginCall = findCall(api.calls, 'POST', '/auth/login')
    const meCall = findCall(api.calls, 'GET', '/auth/me')
    expect(loginCall?.data).toEqual({
      email: 'student@example.com',
      password: 'password123',
    })
    expect(loginCall?.withCredentials).toBe(true)
    expect(meCall?.authorization).toBe('Bearer login-token')
    expect(findCall(api.calls, 'POST', '/auth/refresh')).toBeUndefined()
  })

  it('surfaces invalid credential errors without refreshing', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({
          status: 401,
          data: { detail: 'Invalid email or password' },
        }),
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook({ status: 'unauthenticated', user: null })

    let caught: unknown
    await act(async () => {
      try {
        await result.current.login({
          email: 'student@example.com',
          password: 'wrong',
        })
      } catch (error) {
        caught = error
      }
    })

    expect(isApiError(caught)).toBe(true)
    expect(caught).toMatchObject({
      kind: 'http',
      status: 401,
      message: 'Invalid email or password',
    })
    expect(result.current.status).toBe('unauthenticated')
    expect(accessTokenStore.get()).toBeNull()
    expect(findCall(api.calls, 'POST', '/auth/refresh')).toBeUndefined()
  })

  it('registers a student account without changing the session', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/register',
        respond: () => ({ status: 201, data: backendUser }),
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook({ status: 'unauthenticated', user: null })

    await act(async () => {
      await result.current.register({
        email: 'new@example.com',
        password: 'password123',
        first_name: 'New',
        last_name: 'Student',
      })
    })

    expect(findCall(api.calls, 'POST', '/auth/register')?.data).toEqual({
      email: 'new@example.com',
      password: 'password123',
      first_name: 'New',
      last_name: 'Student',
    })
    expect(findCall(api.calls, 'POST', '/auth/register')?.data).not.toHaveProperty('role')
    expect(result.current.status).toBe('unauthenticated')
    expect(accessTokenStore.get()).toBeNull()
  })

  it('logs out, clears user queries, and preserves public queries', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/logout',
        respond: () => ({ data: { message: 'Logged out successfully' } }),
      },
    ])
    restoreApi = api.restore

    const { result, queryClient } = renderAuthHook({
      status: 'authenticated',
      user: authUser,
    })
    accessTokenStore.set('access-token')
    queryClient.setQueryData(['auth', 'me'], backendUser)
    queryClient.setQueryData(['user', 'courses'], [])
    queryClient.setQueryData(['courses', 'public'], [])

    await act(async () => {
      await result.current.logout()
    })

    const logoutCall = findCall(api.calls, 'POST', '/auth/logout')
    expect(logoutCall?.data).toBeUndefined()
    expect(logoutCall?.withCredentials).toBe(true)
    expect(result.current.status).toBe('unauthenticated')
    expect(result.current.user).toBeNull()
    expect(accessTokenStore.get()).toBeNull()
    expect(queryClient.getQueryData(['auth', 'me'])).toBeUndefined()
    expect(queryClient.getQueryData(['user', 'courses'])).toBeUndefined()
    expect(queryClient.getQueryData(['courses', 'public'])).toEqual([])
  })

  it('clears the session when logout fails at the network boundary', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/logout',
        respond: () => {
          throw new AxiosError('Network Error')
        },
      },
    ])
    restoreApi = api.restore

    const { result } = renderAuthHook({ status: 'authenticated', user: authUser })
    accessTokenStore.set('access-token')

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.status).toBe('unauthenticated')
    expect(accessTokenStore.get()).toBeNull()
  })

  it('clears the session when the interceptor reports expiry', async () => {
    const { result } = renderAuthHook({ status: 'authenticated', user: authUser })
    accessTokenStore.set('access-token')

    act(() => {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    })

    expect(result.current.status).toBe('unauthenticated')
    expect(result.current.user).toBeNull()
    expect(accessTokenStore.get()).toBeNull()
  })
})
