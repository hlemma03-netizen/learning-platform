import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'

import { isApiError, normalizeApiError } from './error'

function makeResponse(status: number, data: unknown): AxiosResponse {
  return {
    data,
    status,
    statusText: '',
    headers: {},
    config: {} as InternalAxiosRequestConfig,
  }
}

function makeAxiosError(options: {
  status?: number
  data?: unknown
  code?: string
  message?: string
  hasResponse?: boolean
}): AxiosError {
  const error = new AxiosError(options.message ?? 'Request failed', options.code)
  if (options.hasResponse !== false && options.status !== undefined) {
    error.response = makeResponse(options.status, options.data)
  }
  return error
}

describe('normalizeApiError', () => {
  it('normalizes a string error', () => {
    expect(normalizeApiError('Something went wrong')).toEqual({
      kind: 'unknown',
      message: 'Something went wrong',
    })
  })

  it('normalizes an unknown error value', () => {
    expect(normalizeApiError({ foo: 'bar' })).toEqual({
      kind: 'unknown',
      message: 'An unexpected error occurred. Please try again.',
    })
  })

  it('normalizes an Axios 401 response', () => {
    const error = makeAxiosError({
      status: 401,
      data: { detail: 'Could not validate credentials' },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 401,
      message: 'Could not validate credentials',
    })
  })

  it('normalizes an Axios 403 response', () => {
    const error = makeAxiosError({
      status: 403,
      data: { detail: 'Teacher access required' },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 403,
      message: 'Teacher access required',
    })
  })

  it('normalizes an Axios 404 response', () => {
    const error = makeAxiosError({
      status: 404,
      data: { detail: 'Course not found' },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 404,
      message: 'Course not found',
    })
  })

  it('normalizes an Axios 422 validation response', () => {
    const error = makeAxiosError({
      status: 422,
      data: {
        detail: [
          {
            loc: ['body', 'email'],
            msg: 'value is not a valid email address',
            type: 'value_error',
          },
        ],
      },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 422,
      message: 'email: value is not a valid email address',
    })
  })

  it('normalizes the backend structured 422 validation response', () => {
    const error = makeAxiosError({
      status: 422,
      data: {
        detail: 'Request validation failed',
        errors: [
          { field: 'email', message: 'value is not a valid email address' },
          { field: 'password', message: 'String should have at least 12 characters' },
        ],
      },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 422,
      message:
        'email: value is not a valid email address; password: String should have at least 12 characters',
    })
  })

  it('normalizes an Axios 500 response without exposing raw detail', () => {
    const error = makeAxiosError({
      status: 500,
      data: { detail: 'sqlalchemy.exc.InternalError: secret' },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 500,
      message: 'An unexpected server error occurred. Please try again later.',
    })
  })

  it('normalizes a network failure', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK')

    expect(normalizeApiError(error)).toEqual({
      kind: 'network',
      message: 'Unable to reach the server. Please check your connection.',
    })
  })

  it('normalizes a timeout', () => {
    const error = makeAxiosError({
      code: 'ECONNABORTED',
      message: 'timeout of 10000ms exceeded',
      hasResponse: false,
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'timeout',
      message: 'The request timed out. Please try again.',
    })
  })

  it('normalizes a malformed or unexpected backend response', () => {
    const error = makeAxiosError({
      status: 422,
      data: { detail: [{ unexpected: true }] },
    })

    expect(normalizeApiError(error)).toEqual({
      kind: 'http',
      status: 422,
      message: 'The request contains invalid data.',
    })
  })

  it('passes an already normalized API error through unchanged', () => {
    const error = {
      kind: 'http' as const,
      status: 401,
      message: 'Invalid refresh token',
    }

    expect(isApiError(error)).toBe(true)
    expect(normalizeApiError(error)).toBe(error)
  })
})
