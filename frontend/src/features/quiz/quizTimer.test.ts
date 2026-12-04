import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  formatRemainingTime,
  parseUtcTimestamp,
  useQuizTimeRemaining,
} from './quizTimer'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('parseUtcTimestamp', () => {
  it('treats a trailing Z as UTC', () => {
    expect(parseUtcTimestamp('2026-11-21T10:00:00Z')).toBe(
      Date.UTC(2026, 10, 21, 10, 0, 0),
    )
    expect(parseUtcTimestamp('2026-11-21T10:00:00.123Z')).toBe(
      Date.UTC(2026, 10, 21, 10, 0, 0, 123),
    )
  })

  it('treats a naive ISO timestamp as UTC', () => {
    expect(parseUtcTimestamp('2026-11-21T10:00:00')).toBe(
      Date.UTC(2026, 10, 21, 10, 0, 0),
    )
    expect(parseUtcTimestamp('2026-11-21T10:00:00.123')).toBe(
      Date.UTC(2026, 10, 21, 10, 0, 0, 123),
    )
  })

  it('returns NaN for invalid input', () => {
    expect(Number.isNaN(parseUtcTimestamp('not-a-date'))).toBe(true)
    expect(Number.isNaN(parseUtcTimestamp(''))).toBe(true)
  })
})

describe('formatRemainingTime', () => {
  it('formats finite values and avoids NaN output', () => {
    expect(formatRemainingTime(65_000)).toBe('01:05')
    expect(formatRemainingTime(-1)).toBe('00:00')
    expect(formatRemainingTime(Number.NaN)).toBe('00:00')
  })
})

describe('useQuizTimeRemaining', () => {
  it('expires and calls onExpire at the UTC deadline', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-21T10:00:00Z'))
    const onExpire = vi.fn()
    const { result } = renderHook(() =>
      useQuizTimeRemaining('2026-11-21T10:00:00', 5, onExpire),
    )

    expect(result.current).toBe(300_000)
    act(() => {
      vi.setSystemTime(new Date('2026-11-21T10:05:00Z'))
      vi.advanceTimersByTime(1_000)
    })
    expect(result.current).toBe(0)
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('does not drive NaN-based expiry behavior for invalid timestamps', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-21T10:00:00Z'))
    const onExpire = vi.fn()
    const { result } = renderHook(() =>
      useQuizTimeRemaining('not-a-date', 5, onExpire),
    )

    expect(result.current).toBe(0)
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(result.current).toBe(0)
    expect(onExpire).not.toHaveBeenCalled()
  })
})
