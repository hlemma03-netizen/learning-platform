import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendTeacherCourse,
  backendTeacherLesson,
  backendTeacherQuiz,
} from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

const courseId = backendTeacherCourse.id

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function workspaceRoutes() {
  return [
    {
      method: 'GET',
      url: `/courses/teacher/${courseId}`,
      respond: () => ({ data: backendTeacherCourse }),
    },
    {
      method: 'GET',
      url: `/lessons/course/${courseId}`,
      respond: () => ({ data: [backendTeacherLesson] }),
    },
    {
      method: 'GET',
      url: `/quizzes/course/${courseId}`,
      respond: () => ({ data: [backendTeacherQuiz] }),
    },
  ]
}

describe('teacher course workspace', () => {
  it('renders the course, lessons, and quizzes from the API', async () => {
    const api = mockApi(workspaceRoutes())
    restoreApi = api.restore

    renderLearningRoute(`/app/teacher/courses/${courseId}`, teacherSession)

    expect(await screen.findByRole('heading', { name: 'English Foundations' })).toBeInTheDocument()
    expect(screen.getByText('Present Simple')).toBeInTheDocument()
    expect(screen.getByText('Grammar Check')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open editor' })).toHaveAttribute(
      'href',
      `/app/teacher/courses/${courseId}/lessons/${backendTeacherLesson.id}`,
    )
    expect(screen.getByRole('link', { name: 'Build quiz' })).toHaveAttribute(
      'href',
      `/app/teacher/courses/${courseId}/quizzes/${backendTeacherQuiz.id}`,
    )
    expect(
      findCall(api.calls, 'GET', `/courses/teacher/${courseId}`),
    ).toBeDefined()
  })

  it('creates a lesson with backend field names and order', async () => {
    const api = mockApi([
      ...workspaceRoutes(),
      {
        method: 'POST',
        url: `/lessons/course/${courseId}`,
        respond: () => ({ status: 201, data: backendTeacherLesson }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/teacher/courses/${courseId}`, teacherSession)
    expect(await screen.findByText('Present Simple')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New lesson' }))
    await user.type(screen.getByLabelText('Title'), 'Past Simple')
    await user.type(screen.getByLabelText('Description'), 'Past tense practice.')
    await user.type(screen.getByLabelText('Content'), 'Regular verbs.')
    await user.clear(screen.getByLabelText('Order'))
    await user.type(screen.getByLabelText('Order'), '2')
    await user.click(screen.getByRole('button', { name: 'Create lesson' }))

    expect(
      findCall(api.calls, 'POST', `/lessons/course/${courseId}`)?.data,
    ).toEqual({
      title: 'Past Simple',
      description: 'Past tense practice.',
      content: 'Regular verbs.',
      order: 2,
    })
  })

  it('creates a quiz with backend field names', async () => {
    const api = mockApi([
      ...workspaceRoutes(),
      {
        method: 'POST',
        url: `/quizzes/course/${courseId}`,
        respond: () => ({ status: 201, data: backendTeacherQuiz }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/teacher/courses/${courseId}`, teacherSession)
    expect(await screen.findByText('Grammar Check')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New quiz' }))
    await user.type(screen.getByLabelText('Title'), 'Vocabulary Check')
    await user.click(screen.getByRole('button', { name: 'Create quiz' }))

    expect(findCall(api.calls, 'POST', `/quizzes/course/${courseId}`)?.data).toEqual({
      title: 'Vocabulary Check',
      description: '',
      lesson_id: null,
      time_limit_minutes: null,
      max_attempts: 1,
    })
  })
})
