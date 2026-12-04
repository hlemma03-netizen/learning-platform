import { useEffect, useRef, useState } from 'react'

interface QuizTimerProps {
  remainingMs: number
}

const announcementThresholds = [0, 30, 60, 300, 600] as const

function formatAnnouncement(seconds: number) {
  if (seconds === 0) return 'Time expired'
  if (seconds >= 60) {
    const minutes = seconds / 60
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} remaining`
  }
  return `${seconds} seconds remaining`
}

export function QuizTimer({ remainingMs }: QuizTimerProps) {
  const expired = remainingMs <= 0
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  const [announcement, setAnnouncement] = useState('')
  const lastThresholdRef = useRef<number | null>(null)
  const previousSecondsRef = useRef(totalSeconds)

  useEffect(() => {
    if (totalSeconds > previousSecondsRef.current) {
      lastThresholdRef.current = null
    }
    previousSecondsRef.current = totalSeconds

    const threshold =
      announcementThresholds.find((value) => totalSeconds <= value) ?? null
    if (threshold === lastThresholdRef.current) return

    lastThresholdRef.current = threshold
    setAnnouncement(threshold === null ? '' : formatAnnouncement(threshold))
  }, [totalSeconds])

  return (
    <div className="rounded-lg border border-border bg-surface px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-strong">
        Time remaining
      </p>
      <p
        role="timer"
        aria-label="Time remaining"
        className="mt-1 text-xl font-semibold tabular-nums text-ink"
      >
        {formatted}
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {expired ? (
        <p role="alert" className="mt-1 text-sm text-danger">
          Time expired
        </p>
      ) : null}
    </div>
  )
}
