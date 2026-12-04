import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendCourse,
  backendQuizAttempt,
  backendQuizSummary,
  backendStudentQuiz,
} from '@/test/fixtures'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const quizPath = `/app/student/quizzes/${backendQuizSummary.id}`

describe('quiz instructions', () => {
  it('explains the quiz rules and navigates to a started attempt', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/quizzes/student/${backendQuizSummary.id}`,
        respond: () => ({ data: backendStudentQuiz }),
      },
      {
        method: 'POST',
        url: `/quiz-attempts/quiz/${backendQuizSummary.id}/start`,
        respond: () => ({ status: 201, data: backendQuizAttempt }),
      },
      {
        method: 'GET',
        url: `/quiz-attempts/my/${backendQuizAttempt.id}`,
        respond: () => ({ data: backendQuizAttempt }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(quizPath)

    expect(await screen.findByRole('heading', { name: 'Grammar Check' })).toBeInTheDocument()
    expect(screen.getByText('3', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('5 minutes')).toBeInTheDocument()
    expect(screen.getByText('Up to 2 attempts')).toBeInTheDocument()
    expect(
      screen.getByText(/Starting creates a real attempt that is recorded by the server/),
    ).toBeInTheDocument()
    expect(screen.getByText('Multiple choice')).toBeInTheDocument()
    expect(screen.getByText('True or false')).toBeInTheDocument()
    expect(screen.getByText('Short answer')).toBeInTheDocument()
    expect(
      screen.getByText(/After submitting, you will see the result page/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/As you answer, drafts are saved in this browser for this attempt/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/does not provide written explanations or pass\/fail status/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Back to course quizzes' }),
    ).toHaveAttribute('href', `/app/student/courses/${backendCourse.id}/quizzes`)
    expect(screen.getByRole('link', { name: 'Attempt history' })).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendQuizSummary.id}/attempts`,
    )

    await user.click(screen.getByRole('button', { name: 'Start quiz' }))

    expect(
      findCall(api.calls, 'POST', `/quiz-attempts/quiz/${backendQuizSummary.id}/start`),
    ).toBeDefined()
    expect(await screen.findByText('Question 1 of 3')).toBeInTheDocument()
  })

  it('shows the backend error when the attempt limit is reached', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/quizzes/student/${backendQuizSummary.id}`,
        respond: () => ({ data: backendStudentQuiz }),
      },
      {
        method: 'POST',
        url: `/quiz-attempts/quiz/${backendQuizSummary.id}/start`,
        respond: () => ({
          status: 400,
          data: { detail: 'Maximum number of attempts reached' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(quizPath)

    await user.click(await screen.findByRole('button', { name: 'Start quiz' }))

    expect(
      await screen.findByText('Maximum number of attempts reached'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start quiz' })).toBeEnabled()
  })
})
