import axios from 'axios'

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'unknown'

export interface ApiError {
  message: string
  kind: ApiErrorKind
  status?: number
}

export function isApiError(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) return false
  const error = value as Partial<ApiError>
  return typeof error.message === 'string' && typeof error.kind === 'string'
}

const DEFAULT_MESSAGES: Record<number, string> = {
  401: 'Authentication required. Please sign in and try again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  422: 'The request contains invalid data.',
  500: 'An unexpected server error occurred. Please try again later.',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getValidationMessage(detail: unknown): string | undefined {
  if (!Array.isArray(detail)) return undefined

  const messages = detail
    .map((item) => {
      if (!isRecord(item)) return undefined

      const msg = typeof item.msg === 'string' ? item.msg.trim() : ''
      if (!msg) return undefined

      const loc = Array.isArray(item.loc) ? item.loc : []
      const field = [...loc]
        .reverse()
        .find((part): part is string => typeof part === 'string' && part !== 'body')

      return field ? `${field}: ${msg}` : msg
    })
    .filter((message): message is string => Boolean(message))

  if (messages.length === 0) return undefined
  return messages.join('; ')
}

function getStructuredValidationMessage(errors: unknown): string | undefined {
  if (!Array.isArray(errors)) return undefined

  const messages = errors
    .map((item) => {
      if (!isRecord(item)) return undefined

      const message = typeof item.message === 'string' ? item.message.trim() : ''
      if (!message) return undefined

      const field = typeof item.field === 'string' ? item.field.trim() : ''
      return field ? `${field}: ${message}` : message
    })
    .filter((message): message is string => Boolean(message))

  if (messages.length === 0) return undefined
  return messages.join('; ')
}

function getResponseMessage(status: number | undefined, data: unknown): string {
  if (status === 422) {
    const body = isRecord(data) ? data : undefined
    const structuredMessage = body
      ? getStructuredValidationMessage(body.errors)
      : undefined
    if (structuredMessage) return structuredMessage

    const detail = body?.detail
    const validationMessage = getValidationMessage(detail)
    if (validationMessage) return validationMessage
    if (typeof detail === 'string' && detail.trim()) return detail.trim()
    return DEFAULT_MESSAGES[422]
  }

  if (status === 500 || (status !== undefined && status >= 500)) {
    return DEFAULT_MESSAGES[500]
  }

  if (isRecord(data) && typeof data.detail === 'string' && data.detail.trim()) {
    return data.detail.trim()
  }

  if (status !== undefined && DEFAULT_MESSAGES[status]) {
    return DEFAULT_MESSAGES[status]
  }

  return 'An unexpected error occurred. Please try again.'
}

export function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) return error

  if (typeof error === 'string' && error.trim()) {
    return { kind: 'unknown', message: error.trim() }
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return {
        kind: 'timeout',
        message: 'The request timed out. Please try again.',
      }
    }

    if (!error.response) {
      return {
        kind: 'network',
        message: 'Unable to reach the server. Please check your connection.',
      }
    }

    const status = error.response.status
    return {
      kind: 'http',
      status,
      message: getResponseMessage(status, error.response.data),
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return { kind: 'unknown', message: 'An unexpected error occurred. Please try again.' }
  }

  return { kind: 'unknown', message: 'An unexpected error occurred. Please try again.' }
}
