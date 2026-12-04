import { describe, expect, it } from 'vitest'

import { resolveApiBaseUrl } from './index'

describe('resolveApiBaseUrl', () => {
  it('accepts a valid HTTP URL', () => {
    expect(resolveApiBaseUrl('http://localhost:8000/api/v1', false)).toBe(
      'http://localhost:8000/api/v1',
    )
  })

  it('accepts a valid HTTPS URL', () => {
    expect(resolveApiBaseUrl('https://api.example.com/api/v1', false)).toBe(
      'https://api.example.com/api/v1',
    )
  })

  it('normalizes trailing slashes', () => {
    expect(resolveApiBaseUrl('https://api.example.com/api/v1///', false)).toBe(
      'https://api.example.com/api/v1',
    )
  })

  it('rejects an invalid URL', () => {
    expect(() => resolveApiBaseUrl('not-a-url', false)).toThrow(
      'Invalid VITE_API_BASE_URL "not-a-url": expected an absolute URL.',
    )
  })

  it('rejects an unsupported protocol', () => {
    expect(() => resolveApiBaseUrl('ftp://api.example.com/api/v1', false)).toThrow(
      'Invalid VITE_API_BASE_URL "ftp://api.example.com/api/v1": expected http or https.',
    )
  })

  it('rejects query strings', () => {
    expect(() =>
      resolveApiBaseUrl('https://api.example.com/api/v1?debug=true', false),
    ).toThrow(
      'Invalid VITE_API_BASE_URL "https://api.example.com/api/v1?debug=true": query strings and fragments are not allowed.',
    )
  })

  it('rejects hash fragments', () => {
    expect(() =>
      resolveApiBaseUrl('https://api.example.com/api/v1#frag', false),
    ).toThrow(
      'Invalid VITE_API_BASE_URL "https://api.example.com/api/v1#frag": query strings and fragments are not allowed.',
    )
  })

  it('requires an explicit value in production when missing', () => {
    expect(() => resolveApiBaseUrl(undefined, false)).toThrow(
      'Missing VITE_API_BASE_URL: configure the production API base URL (for example https://api.example.com/api/v1).',
    )
  })

  it('uses the development fallback when value is missing', () => {
    expect(resolveApiBaseUrl(undefined, true)).toBe('http://127.0.0.1:8000/api/v1')
  })
})
