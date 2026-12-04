import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { loginUser } from '@/features/auth/authApi'
import { SESSION_EXPIRED_EVENT } from '@/features/auth/sessionEvents'
import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { apiClient } from '@/lib/api/client'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'

const refreshRoute: MockRoute = {
  method: 'POST',
  url: '/auth/refresh',
  respond: () => ({
    data: { access_token: 'refreshed-token', token_type: 'bearer' },
  }),
}

let restoreApi: () => void = () => void 0

function watchSessionExpired() {
  const handler = vi.fn()
  window.addEventListener(SESSION_EXPIRED_EVENT, handler)
  return {
    handler,
    cleanup: () => window.removeEventListener(SESSION_EXPIRED_EVENT, handler),
  }
}

beforeAll(() => {
  installAuthInterceptors()
})

beforeEach(() => {
  accessTokenStore.clear()
})

afterEach(() => {
  restoreApi()
  restoreApi = () => void 0
  accessTokenStore.clear()
})

describe('auth interceptors', () => {
  it('refreshes with credentials and no token body, then retries once', async () => {
    const api = mockApi([
      refreshRoute,
      {
        method: 'GET',
        url: '/courses',
        respond: (config) => {
          const authorization = config.headers?.get?.('Authorization')
          if (authorization === 'Bearer initial-token') {
            return { status: 401, data: { detail: 'Could not validate credentials' } }
          }
          return { data: [{ id: 'course-1' }] }
        },
      },
    ])
    restoreApi = api.restore
    accessTokenStore.set('initial-token')

    const response = await apiClient.get('/courses')

    expect(response.data).toEqual([{ id: 'course-1' }])
    const refreshCall = findCall(api.calls, 'POST', '/auth/refresh')
    expect(refreshCall?.data).toBeUndefined()
    expect(refreshCall?.withCredentials).toBe(true)
    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
    expect(api.calls.filter((call) => call.url === '/courses')).toHaveLength(2)
    expect(accessTokenStore.get()).toBe('refreshed-token')
  })

  it('shares one refresh across concurrent 401 responses', async () => {
    const api = mockApi([
      refreshRoute,
      {
        method: 'GET',
        url: '/courses',
        respond: (config) => {
          const authorization = config.headers?.get?.('Authorization')
          if (authorization === 'Bearer initial-token') {
            return { status: 401, data: { detail: 'Could not validate credentials' } }
          }
          return { data: [] }
        },
      },
    ])
    restoreApi = api.restore
    accessTokenStore.set('initial-token')

    await Promise.all([apiClient.get('/courses'), apiClient.get('/courses')])

    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
    expect(api.calls.filter((call) => call.url === '/courses')).toHaveLength(4)
  })

  it('does not retry a request more than once', async () => {
    const api = mockApi([
      refreshRoute,
      {
        method: 'GET',
        url: '/courses',
        respond: () => ({
          status: 401,
          data: { detail: 'Could not validate credentials' },
        }),
      },
    ])
    restoreApi = api.restore
    accessTokenStore.set('initial-token')

    await expect(apiClient.get('/courses')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
    expect(api.calls.filter((call) => call.url === '/courses')).toHaveLength(2)
  })

  it('clears the session when refresh fails and does not loop', async () => {
    const watcher = watchSessionExpired()
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/refresh',
        respond: () => ({
          status: 401,
          data: { detail: 'Invalid refresh token' },
        }),
      },
      {
        method: 'GET',
        url: '/courses',
        respond: () => ({
          status: 401,
          data: { detail: 'Could not validate credentials' },
        }),
      },
    ])
    restoreApi = api.restore
    accessTokenStore.set('initial-token')

    await expect(apiClient.get('/courses')).rejects.toMatchObject({
      kind: 'http',
      status: 401,
    })

    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
    expect(api.calls.filter((call) => call.url === '/courses')).toHaveLength(1)
    expect(accessTokenStore.get()).toBeNull()
    expect(watcher.handler).toHaveBeenCalledTimes(1)
    watcher.cleanup()
  })

  it('does not refresh auth endpoints', async () => {
    const api = mockApi([
      {
        method: 'POST',
        url: '/auth/login',
        respond: () => ({
          status: 401,
          data: { detail: 'Invalid email or password' },
        }),
      },
      refreshRoute,
    ])
    restoreApi = api.restore

    await expect(
      loginUser({ email: 'student@example.com', password: 'wrong' }),
    ).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    })

    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(0)
  })

  it('does not refresh inactive or forbidden responses', async () => {
    const watcher = watchSessionExpired()
    const api = mockApi([
      refreshRoute,
      {
        method: 'GET',
        url: '/courses',
        respond: () => ({ status: 403, data: { detail: 'Inactive user' } }),
      },
      {
        method: 'GET',
        url: '/admin',
        respond: () => ({
          status: 403,
          data: { detail: 'Admin access required' },
        }),
      },
    ])
    restoreApi = api.restore
    accessTokenStore.set('initial-token')

    await expect(apiClient.get('/courses')).rejects.toMatchObject({
      response: { status: 403 },
    })
    expect(watcher.handler).toHaveBeenCalledTimes(1)
    expect(accessTokenStore.get()).toBeNull()

    accessTokenStore.set('initial-token')
    await expect(apiClient.get('/admin')).rejects.toMatchObject({
      response: { status: 403 },
    })
    expect(accessTokenStore.get()).toBe('initial-token')

    expect(api.calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(0)
    watcher.cleanup()
  })
})
