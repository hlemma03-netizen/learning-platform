import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { QuizTimer } from '@/features/quiz/components/QuizTimer'

describe('QuizTimer', () => {
  it('announces only meaningful thresholds in a polite live region', () => {
    const { rerender } = render(<QuizTimer remainingMs={10 * 60 * 1000 + 1000} />)

    const timer = screen.getByRole('timer')
    expect(timer).not.toHaveAttribute('aria-live')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    rerender(<QuizTimer remainingMs={5 * 60 * 1000} />)
    expect(screen.getByRole('status')).toHaveTextContent('5 minutes remaining')

    rerender(<QuizTimer remainingMs={4 * 60 * 1000 + 59 * 1000} />)
    expect(screen.getByRole('status')).toHaveTextContent('5 minutes remaining')

    rerender(<QuizTimer remainingMs={30 * 1000} />)
    expect(screen.getByRole('status')).toHaveTextContent('30 seconds remaining')
  })
})
