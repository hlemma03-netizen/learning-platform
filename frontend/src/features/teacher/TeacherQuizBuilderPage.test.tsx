import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendQuizAttempt,
  backendTeacherLesson,
  backendTeacherOption,
  backendTeacherQuestion,
  backendTeacherQuiz,
} from '@/test/fixtures'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

const courseId = backendTeacherQuiz.course_id
const quizId = backendTeacherQuiz.id
const questionId = backendTeacherQuestion.id

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function builderRoutes(
  options = [backendTeacherOption],
  attempts: unknown[] = [],
): MockRoute[] {
  return [
    {
      method: 'GET',
      url: `/quizzes/teacher/${quizId}`,
      respond: () => ({ data: backendTeacherQuiz }),
    },
    {
      method: 'GET',
      url: `/lessons/course/${courseId}`,
      respond: () => ({ data: [backendTeacherLesson] }),
    },
    {
      method: 'GET',
      url: `/quizzes/${quizId}/questions`,
      respond: () => ({ data: [backendTeacherQuestion] }),
    },
    {
      method: 'GET',
      url: `/quizzes/questions/${questionId}/options`,
      respond: () => ({ data: options }),
    },
    {
      method: 'GET',
      url: `/quiz-attempts/quiz/${quizId}`,
      respond: () => ({ data: attempts }),
    },
  ]
}

describe('teacher quiz builder', () => {
  it('renders teacher question text, options, and answer keys', async () => {
    const api = mockApi(builderRoutes())
    restoreApi = api.restore

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}`,
      teacherSession,
    )

    expect(await screen.findByText('Which sentence uses present simple correctly?')).toBeInTheDocument()
    expect(await screen.findByText('Use it for habits and facts.')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'GET', `/quizzes/questions/${questionId}/options`),
    ).toBeDefined()
  })

  it('adds a question using backend field names', async () => {
    const api = mockApi([
      ...builderRoutes(),
      {
        method: 'POST',
        url: `/quizzes/${quizId}/questions`,
        respond: () => ({ status: 201, data: backendTeacherQuestion }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}`,
      teacherSession,
    )
    expect(await screen.findByText('Which sentence uses present simple correctly?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add question' }))
    const form = screen.getByLabelText('Question').closest('form') as HTMLFormElement
    await user.type(screen.getByLabelText('Question'), 'Choose the correct verb.')
    await user.click(within(form).getByRole('button', { name: 'Add question' }))

    expect(
      findCall(api.calls, 'POST', `/quizzes/${quizId}/questions`)?.data,
    ).toEqual({
      question_text: 'Choose the correct verb.',
      question_type: 'multiple_choice',
      points: 1,
      order: 2,
    })
  })

  it('updates an option when correctness changes', async () => {
    const incorrectOption = { ...backendTeacherOption, is_correct: false }
    const api = mockApi([
      ...builderRoutes([incorrectOption]),
      {
        method: 'PATCH',
        url: `/quizzes/options/${backendTeacherOption.id}`,
        respond: () => ({
          data: { ...incorrectOption, is_correct: true },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}`,
      teacherSession,
    )
    expect(await screen.findByText('Use it for habits and facts.')).toBeInTheDocument()

    const optionRow = screen
      .getByText('Use it for habits and facts.')
      .closest('li') as HTMLElement
    await user.click(within(optionRow).getByRole('checkbox', { name: 'Correct' }))

    await waitFor(() =>
      expect(
        findCall(api.calls, 'PATCH', `/quizzes/options/${backendTeacherOption.id}`)?.data,
      ).toEqual({ is_correct: true }),
    )
  })

  it('locks attempt rules once students have started the quiz', async () => {
    const api = mockApi(builderRoutes([backendTeacherOption], [backendQuizAttempt]))
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/quizzes/${quizId}`,
      teacherSession,
    )
    expect(
      await screen.findByText('Which sentence uses present simple correctly?'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit settings' }))

    expect(
      await screen.findByText(
        'These settings are locked because students have already started this quiz.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Time limit (minutes)')).toBeDisabled()
    expect(screen.getByLabelText('Maximum attempts')).toBeDisabled()
  })
})
