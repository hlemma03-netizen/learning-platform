import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}))

import { apiClient } from '@/lib/api/client'

import {
  changePassword,
  deactivateAccount,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateProfile,
} from './authApi'

const get = vi.mocked(apiClient.get)
const patch = vi.mocked(apiClient.patch)
const post = vi.mocked(apiClient.post)

function unauthorizedError() {
  const error = new AxiosError('Unauthorized')
  error.response = {
    status: 401,
    data: { detail: 'Invalid refresh token' },
  } as never
  return error
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('authApi', () => {
  it('registers through the auth endpoint with snake_case fields', async () => {
    const payload = {
      email: 'student@example.com',
      password: 'password123',
      first_name: 'Student',
      last_name: 'User',
    }
    const user = {
      id: '1',
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      role: 'student' as const,
      is_active: true,
    }
    post.mockResolvedValue({ data: user } as never)

    await expect(registerUser(payload)).resolves.toEqual(user)
    expect(post).toHaveBeenCalledWith('/auth/register', payload)
  })

  it('logs in with credentials and returns an access-token-only response', async () => {
    const response = { access_token: 'access-token', token_type: 'bearer' }
    post.mockResolvedValue({ data: response } as never)

    const result = await loginUser({
      email: 'student@example.com',
      password: 'password123',
    })

    expect(post).toHaveBeenCalledWith('/auth/login', {
      email: 'student@example.com',
      password: 'password123',
    })
    expect(result).toEqual(response)
    expect(result).not.toHaveProperty('refresh_token')
  })

  it('refreshes without sending a refresh-token body', async () => {
    const response = { access_token: 'new-access-token', token_type: 'bearer' }
    post.mockResolvedValue({ data: response } as never)

    await expect(refreshAccessToken()).resolves.toEqual(response)
    expect(post).toHaveBeenCalledWith('/auth/refresh')
  })

  it('logs out without sending a refresh-token body', async () => {
    const response = { message: 'Logged out successfully' }
    post.mockResolvedValue({ data: response } as never)

    await expect(logoutUser()).resolves.toEqual(response)
    expect(post).toHaveBeenCalledWith('/auth/logout')
  })

  it('reads the authenticated user', async () => {
    const user = {
      id: '1',
      email: 'student@example.com',
      first_name: 'Student',
      last_name: 'User',
      role: 'student' as const,
      is_active: true,
    }
    get.mockResolvedValue({ data: user } as never)

    await expect(getCurrentUser()).resolves.toEqual(user)
    expect(get).toHaveBeenCalledWith('/auth/me')
  })

  it('updates the profile with snake_case fields', async () => {
    const payload = { first_name: 'Updated' }
    const user = {
      id: '1',
      email: 'student@example.com',
      first_name: 'Updated',
      last_name: 'User',
      role: 'student' as const,
      is_active: true,
    }
    patch.mockResolvedValue({ data: user } as never)

    await expect(updateProfile(payload)).resolves.toEqual(user)
    expect(patch).toHaveBeenCalledWith('/auth/me', payload)
  })

  it('changes the password through the password endpoint', async () => {
    const payload = {
      current_password: 'old-password',
      new_password: 'new-password',
    }
    const response = { message: 'Password changed successfully' }
    patch.mockResolvedValue({ data: response } as never)

    await expect(changePassword(payload)).resolves.toEqual(response)
    expect(patch).toHaveBeenCalledWith('/auth/me/password', payload)
  })

  it('deactivates through the deactivation endpoint', async () => {
    const response = { message: 'Account deactivated successfully' }
    patch.mockResolvedValue({ data: response } as never)

    await expect(deactivateAccount()).resolves.toEqual(response)
    expect(patch).toHaveBeenCalledWith('/auth/me/deactivate')
  })

  it('normalizes auth errors through the shared API error helper', async () => {
    post.mockRejectedValue(unauthorizedError())

    await expect(refreshAccessToken()).rejects.toEqual({
      kind: 'http',
      status: 401,
      message: 'Invalid refresh token',
    })
  })
})
