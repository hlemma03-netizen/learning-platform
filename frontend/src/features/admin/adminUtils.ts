import { isApiError } from '@/lib/api/error'

export type AdminBadgeTone = 'success' | 'neutral' | 'warning' | 'danger'

export function adminErrorMessage(error: unknown, fallback: string): string {
  return isApiError(error) ? error.message : fallback
}

export function formatAdminDateTime(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export function shortAdminId(value: string): string {
  if (!value) return '—'
  return value.length > 8 ? `${value.slice(0, 8)}…` : value
}

export function adminBadgeClasses(tone: AdminBadgeTone): string {
  const toneClasses: Record<AdminBadgeTone, string> = {
    success: 'ui-badge-success',
    neutral: 'ui-badge',
    warning: 'ui-badge-warning',
    danger: 'ui-badge-danger',
  }
  return toneClasses[tone]
}
