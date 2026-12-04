import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendTeacherCourse,
  backendTeacherLesson,
} from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

const courseId = backendTeacherCourse.id
const lessonId = backendTeacherLesson.id

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('teacher lesson editor', () => {
  it('updates a lesson using backend field names', async () => {
    const api = mockApi([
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
        method: 'PATCH',
        url: `/lessons/${lessonId}`,
        respond: () => ({
          data: { ...backendTeacherLesson, title: 'Present Simple Review' },
        }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(
      `/app/teacher/courses/${courseId}/lessons/${lessonId}`,
      teacherSession,
    )
    expect(await screen.findByLabelText('Title')).toHaveValue(backendTeacherLesson.title)

    await user.clear(screen.getByLabelText('Title'))
    await user.type(screen.getByLabelText('Title'), 'Present Simple Review')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() =>
      expect(findCall(api.calls, 'PATCH', `/lessons/${lessonId}`)?.data).toEqual({
        title: 'Present Simple Review',
        description: backendTeacherLesson.description ?? '',
        content: backendTeacherLesson.content ?? '',
        order: backendTeacherLesson.order,
      }),
    )
  })
})
