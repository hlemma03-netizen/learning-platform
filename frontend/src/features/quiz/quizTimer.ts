import { useEffect, useMemo, useRef, useState } from 'react'

export function formatRemainingTime(milliseconds: number) {
  if (!Number.isFinite(milliseconds)) return '00:00'
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function parseUtcTimestamp(value: string): number {
  if (typeof value !== 'string' || !value.trim()) return Number.NaN
  const normalized = value.trim().replace(' ', 'T')
  const hasExplicitZone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(normalized)
  return new Date(hasExplicitZone ? normalized : `${normalized}Z`).getTime()
}

export function useQuizTimeRemaining(
  startedAt: string,
  timeLimitMinutes: number,
  onExpire?: () => void,
) {
  const deadline = useMemo(() => {
    if (timeLimitMinutes <= 0) {
      return Number.NaN
    }
    const parsed = parseUtcTimestamp(startedAt)
    return Number.isFinite(parsed) ? parsed + timeLimitMinutes * 60_000 : Number.NaN
  }, [startedAt, timeLimitMinutes])

  const [remainingMs, setRemainingMs] = useState(() =>
    Number.isFinite(deadline) ? Math.max(0, deadline - Date.now()) : 0,
  )
  const onExpireRef = useRef(onExpire)
  const expiredRef = useRef(false)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    expiredRef.current = false

    const update = () => {
      const remaining = Number.isFinite(deadline)
        ? Math.max(0, deadline - Date.now())
        : 0
      setRemainingMs(remaining)

      if (remaining === 0 && Number.isFinite(deadline) && !expiredRef.current) {
        expiredRef.current = true
        onExpireRef.current?.()
      }
    }

    update()

    if (!Number.isFinite(deadline)) {
      return
    }

    const interval = window.setInterval(update, 1000)
    return () => window.clearInterval(interval)
  }, [deadline])

  return remainingMs
}
