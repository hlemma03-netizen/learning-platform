const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8000/api/v1'

export function resolveApiBaseUrl(value: string | undefined, isDev: boolean): string {
  const trimmed = value?.trim()
  const candidate = trimmed || (isDev ? DEFAULT_API_BASE_URL : '')

  if (!candidate) {
    throw new Error(
      'Missing VITE_API_BASE_URL: configure the production API base URL (for example https://api.example.com/api/v1).',
    )
  }

  const normalized = candidate.replace(/\/+$/, '')

  let parsed: URL
  try {
    parsed = new URL(normalized)
  } catch {
    throw new Error(
      `Invalid VITE_API_BASE_URL "${candidate}": expected an absolute URL.`,
    )
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(
      `Invalid VITE_API_BASE_URL "${candidate}": expected http or https.`,
    )
  }

  if (parsed.search || parsed.hash) {
    throw new Error(
      `Invalid VITE_API_BASE_URL "${candidate}": query strings and fragments are not allowed.`,
    )
  }

  return normalized
}

export const API_BASE_URL = resolveApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.DEV,
)
