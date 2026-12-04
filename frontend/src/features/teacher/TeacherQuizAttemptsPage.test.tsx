import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendAttemptAnswer,
  backendStudentQuiz,
  backendSubmittedQuizAttempt,
  backendTeacherQuiz,
} from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

const courseId = backendTeacherQuiz.course_id
const quizId = backendTeacherQuiz.id
const attemptId = backendSubmittedQuizAttempt.id
const question = backendStudentQuiz.questions[2]

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function attemptRoutes() {
  return [
    {
      method: 'GET',
      url: `/quizzes/teacher/${quizId}`,
      respond: () => ({ data: backendTeacherQuiz }),
    },
    {
      method: 'GET',
      url: `/quiz-attempts/quiz/${quizId}`,
      respond: () => ({ data: [backendSubmittedQuizAttempt] }),
    },
    {
      method: 'GET',
      url: `/quizzes/${quizId}/questions`,
      respond: () => ({ data: [question] }),
    },
    {
      method: 'GET',
      url: `/quiz-attempts/teacher/${attemptId}/answers`,
      respond: () => ({
        data: [
          {
            ...backendAttemptAnswer,
            attempt_id: attemptId,
            question_id: question.id,
            selected_option_id: null,
            answer_text: 'I will travel to London.',
            is_correct: null,
            points_awarded: 0,
          },
        ],
      }),
    },
  ]
}

describe('teacher quiz attempts', () => {
  it('shows attempts with API-provided status and score', async () => {
    const api = mockApi(attemptRoutes())
    restoreApi = api.restore

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}/attempts`,
      teacherSession,
    )

    expect(await screen.findByText('Submitted')).toBeInTheDocument()
    expect(await screen.findAllByText('Score: 1')).toHaveLength(2)
    expect(screen.getByText(/Answer: I will travel to London\./)).toBeInTheDocument()
    expect(screen.getByText(/Not graded/)).toBeInTheDocument()
    expect(
      findCall(api.calls, 'GET', `/quiz-attempts/quiz/${quizId}`),
    ).toBeDefined()
  })

  it('grades a short answer with backend field names', async () => {
    const api = mockApi([
      ...attemptRoutes(),
      {
        method: 'PATCH',
        url: `/quiz-attempts/answers/${backendAttemptAnswer.id}/grade`,
        respond: () => ({
          data: {
            ...backendAttemptAnswer,
            attempt_id: attemptId,
            question_id: question.id,
            answer_text: 'I will travel to London.',
            is_correct: true,
            points_awarded: 2,
          },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}/attempts`,
      teacherSession,
    )
    expect(await screen.findByText(/Answer: I will travel to London\./)).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Correct' }))
    await user.click(screen.getByRole('button', { name: 'Save grade' }))

    await waitFor(() =>
      expect(
        findCall(
          api.calls,
          'PATCH',
          `/quiz-attempts/answers/${backendAttemptAnswer.id}/grade`,
        )?.data,
      ).toEqual({ is_correct: true, points_awarded: 2 }),
    )
  })
})
