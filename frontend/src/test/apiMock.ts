import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

import { apiClient } from '@/lib/api/client'

export interface MockResult {
  status?: number
  data?: unknown
}

export interface MockRoute {
  method: string
  url: string
  respond: (config: InternalAxiosRequestConfig) => MockResult | Promise<MockResult>
}

export interface MockCall {
  method: string
  url?: string
  data: unknown
  authorization: unknown
  withCredentials?: boolean
  config: InternalAxiosRequestConfig
}

function parseBody(data: unknown) {
  if (typeof data !== 'string') return data
  try {
    return JSON.parse(data)
  } catch {
    return data
  }
}

function normalizeUrl(url: string | undefined) {
  return (url ?? '').split(/[?#]/, 1)[0]
}

function getAuthorization(config: InternalAxiosRequestConfig) {
  const headers = config.headers
  if (headers && typeof headers.get === 'function') {
    return headers.get('Authorization')
  }
  return undefined
}

function makeAxiosError(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
) {
  const response: AxiosResponse = {
    data,
    status,
    statusText: '',
    headers: {},
    config,
  }
  return new AxiosError('Mock request failed', undefined, config, undefined, response)
}

export function mockApi(routes: MockRoute[]) {
  const calls: MockCall[] = []
  const originalAdapter = apiClient.defaults.adapter

  const adapter = async (config: InternalAxiosRequestConfig) => {
    const method = config.method?.toUpperCase() ?? 'GET'
    calls.push({
      method,
      url: config.url,
      data: parseBody(config.data),
      authorization: getAuthorization(config),
      withCredentials: config.withCredentials,
      config,
    })

    const requestPath = normalizeUrl(config.url)
    const route = routes.find(
      (candidate) =>
        candidate.method === method && normalizeUrl(candidate.url) === requestPath,
    )

    if (!route) {
      throw makeAxiosError(config, 404, { detail: 'No mock route' })
    }

    const result = await route.respond(config)
    const response: AxiosResponse = {
      data: 'data' in result ? result.data : {},
      status: result.status ?? 200,
      statusText: '',
      headers: {},
      config,
    }

    if (response.status >= 400) {
      throw makeAxiosError(config, response.status, response.data)
    }

    return response
  }

  apiClient.defaults.adapter = adapter as never

  return {
    calls,
    restore: () => {
      apiClient.defaults.adapter = originalAdapter
    },
  }
}

export function findCall(
  calls: MockCall[],
  method: string,
  url: string,
) {
  const expectedPath = normalizeUrl(url)
  return calls.find(
    (call) => call.method === method && normalizeUrl(call.url) === expectedPath,
  )
}
