import { isApiError } from '@/lib/api/error'

export function teacherErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return isApiError(error) ? error.message : fallback
}

export function teacherShortId(id: string): string {
  return id.slice(0, 8)
}

export function teacherFormatDate(value: string | null): string {
  if (!value) return 'Not submitted'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}
