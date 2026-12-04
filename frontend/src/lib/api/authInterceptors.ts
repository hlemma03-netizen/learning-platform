import axios, { type InternalAxiosRequestConfig } from 'axios'

import { accessTokenStore } from '@/features/auth/accessToken'
import { refreshAccessTokenOnce } from '@/features/auth/authApi'
import { notifySessionExpired } from '@/features/auth/sessionEvents'

import { apiClient } from './client'

type AuthRequestConfig = InternalAxiosRequestConfig & {
  _authRetried?: boolean
  _skipAuthRefresh?: boolean
}

const EXCLUDED_AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
]

function isExcludedAuthEndpoint(url: string | undefined) {
  if (!url) return false
  return EXCLUDED_AUTH_ENDPOINTS.some(
    (endpoint) => url === endpoint || url.endsWith(endpoint),
  )
}

function hasInactiveAccountDetail(error: unknown) {
  if (!axios.isAxiosError(error)) return false
  const data = error.response?.data
  if (typeof data !== 'object' || data === null || !('detail' in data)) {
    return false
  }
  const detail = data.detail
  return typeof detail === 'string' && /inactive/i.test(detail)
}

function expireSession() {
  accessTokenStore.clear()
  notifySessionExpired()
}

let installed = false

export function installAuthInterceptors() {
  if (installed) return
  installed = true

  apiClient.interceptors.request.use((config) => {
    const token = accessTokenStore.get()
    if (token && !isExcludedAuthEndpoint(config.url)) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  })

  apiClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) throw error

      const status = error.response?.status
      const config = error.config as AuthRequestConfig | undefined

      if (status === 403 && hasInactiveAccountDetail(error)) {
        expireSession()
        throw error
      }

      if (
        status !== 401 ||
        !config ||
        config._authRetried ||
        config._skipAuthRefresh ||
        isExcludedAuthEndpoint(config.url) ||
        hasInactiveAccountDetail(error)
      ) {
        throw error
      }

      config._authRetried = true

      try {
        const { access_token } = await refreshAccessTokenOnce()
        accessTokenStore.set(access_token)
        config.headers.set('Authorization', `Bearer ${access_token}`)
        return await apiClient.request(config)
      } catch (refreshError) {
        expireSession()
        throw refreshError
      }
    },
  )
}
