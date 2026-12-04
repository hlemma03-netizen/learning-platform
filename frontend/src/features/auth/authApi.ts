import type { AxiosRequestConfig } from 'axios'

import { apiClient } from '@/lib/api/client'
import { normalizeApiError } from '@/lib/api/error'

import type {
  AccessTokenResponse,
  AuthUserResponse,
  ChangePasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  UpdateProfileRequest,
} from './types'

async function unwrap<T>(call: () => Promise<{ data: T }>): Promise<T> {
  try {
    return (await call()).data
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export function registerUser(payload: RegisterRequest) {
  return unwrap(() =>
    apiClient.post<AuthUserResponse>('/auth/register', payload),
  )
}

export function loginUser(payload: LoginRequest) {
  return unwrap(() =>
    apiClient.post<AccessTokenResponse>('/auth/login', payload),
  )
}

type SkipRefreshConfig = AxiosRequestConfig & { _skipAuthRefresh?: boolean }

export function refreshAccessToken() {
  return unwrap(() => apiClient.post<AccessTokenResponse>('/auth/refresh'))
}

let refreshInFlight: Promise<AccessTokenResponse> | null = null

export function refreshAccessTokenOnce() {
  if (!refreshInFlight) {
    refreshInFlight = refreshAccessToken().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

export function getCurrentUser(options?: { skipAuthRefresh?: boolean }) {
  if (options?.skipAuthRefresh) {
    const config: SkipRefreshConfig = { _skipAuthRefresh: true }
    return unwrap(() => apiClient.get<AuthUserResponse>('/auth/me', config))
  }
  return unwrap(() => apiClient.get<AuthUserResponse>('/auth/me'))
}

export function logoutUser() {
  return unwrap(() => apiClient.post<MessageResponse>('/auth/logout'))
}

export function updateProfile(payload: UpdateProfileRequest) {
  return unwrap(() =>
    apiClient.patch<AuthUserResponse>('/auth/me', payload),
  )
}

export function changePassword(payload: ChangePasswordRequest) {
  return unwrap(() =>
    apiClient.patch<MessageResponse>('/auth/me/password', payload),
  )
}

export function deactivateAccount() {
  return unwrap(() =>
    apiClient.patch<MessageResponse>('/auth/me/deactivate'),
  )
}
