import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { mockApi } from '@/test/apiMock'
import { backendQuizAttempt, backendQuizSummary, backendStudentQuiz } from '@/test/fixtures'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const historyPath = `/app/student/quizzes/${backendQuizSummary.id}/attempts`
const submittedAttempt = {
  ...backendQuizAttempt,
  status: 'submitted' as const,
  submitted_at: '2026-11-21T10:05:00Z',
  score: 1,
}
const quizRoute = {
  method: 'GET' as const,
  url: `/quizzes/student/${backendQuizSummary.id}`,
  respond: () => ({ data: backendStudentQuiz }),
}

describe('quiz attempt history', () => {
  it('shows only attempts belonging to the requested quiz', async () => {
    const api = mockApi([
      quizRoute,
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({
          data: [
            submittedAttempt,
            backendQuizAttempt,
            {
              ...submittedAttempt,
              id: '99999999-9999-4999-8999-999999999999',
              quiz_id: 'aaaaaaaa-1111-4111-8111-111111111111',
            },
          ],
        }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(historyPath)

    expect(await screen.findByRole('heading', { name: 'Grammar Check attempts' })).toBeInTheDocument()
    expect(
      screen.getByText(/Review your attempts for this quiz, including status, score, and submitted time/),
    ).toBeInTheDocument()
    expect(screen.getByText('Attempts recorded: 2 of 2')).toBeInTheDocument()
    expect(
      screen.getByText('Finish your in-progress attempt before starting another.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Status: Submitted')).toBeInTheDocument()
    expect(screen.getByText('Status: In progress')).toBeInTheDocument()
    expect(screen.getByText('Score: 1')).toBeInTheDocument()
    expect(screen.getByText('Not submitted yet')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'View results' })).toHaveLength(1)
    expect(screen.getAllByRole('link', { name: 'Continue attempt' })).toHaveLength(1)
  })

  it('shows retry availability for a submitted attempt', async () => {
    restoreApi = mockApi([
      quizRoute,
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({ data: [submittedAttempt] }),
      },
    ]).restore

    renderLearningRoute(historyPath)

    expect(await screen.findByText('Attempts recorded: 1 of 2')).toBeInTheDocument()
    expect(
      screen.getByText('Another attempt is available. 1 of 2 used.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View results' })).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendQuizSummary.id}/attempts/${backendQuizAttempt.id}/results`,
    )
  })

  it('shows an empty state when there are no attempts', async () => {
    restoreApi = mockApi([
      quizRoute,
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({ data: [] }),
      },
    ]).restore

    renderLearningRoute(historyPath)

    expect(await screen.findByText('No attempts yet')).toBeInTheDocument()
    expect(
      screen.getByText(/Your completed and in-progress attempts will appear here/),
    ).toBeInTheDocument()
  })
})
