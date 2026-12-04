import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { mockApi } from '@/test/apiMock'
import { backendTeacherCourse } from '@/test/fixtures'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('teacher dashboard', () => {
  it('organizes course actions around real teacher routes', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/my-courses',
        respond: () => ({ data: [backendTeacherCourse] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard', teacherSession)

    expect(
      await screen.findByRole('heading', { name: 'Teacher Dashboard' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Teaching workspace' }),
    ).toBeInTheDocument()

    const courseBase = `/app/teacher/courses/${backendTeacherCourse.id}`
    expect(screen.getByRole('link', { name: 'Edit course' })).toHaveAttribute(
      'href',
      courseBase,
    )
    expect(screen.getByRole('link', { name: 'Manage lessons' })).toHaveAttribute(
      'href',
      courseBase,
    )
    expect(screen.getByRole('link', { name: 'Manage quizzes' })).toHaveAttribute(
      'href',
      courseBase,
    )
    expect(screen.getByRole('link', { name: 'Create course' })).toHaveAttribute(
      'href',
      '/app/teacher/courses',
    )
  })
})
