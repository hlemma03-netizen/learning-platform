import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { backendTeacherCourse, backendTeacherDraftCourse } from '@/test/fixtures'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function courseRoutes(courses = [backendTeacherCourse]): MockRoute[] {
  return [
    {
      method: 'GET',
      url: '/courses/my-courses',
      respond: () => ({ data: courses }),
    },
  ]
}

describe('teacher courses page', () => {
  it('renders owned courses with an authenticated request', async () => {
    const api = mockApi(courseRoutes([backendTeacherCourse, backendTeacherDraftCourse]))
    restoreApi = api.restore

    renderLearningRoute('/app/teacher/courses', teacherSession)

    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByText('Business English Draft')).toBeInTheDocument()
    expect(screen.getAllByText('Published')).toHaveLength(1)
    expect(screen.getAllByText('Draft')).toHaveLength(1)
    expect(findCall(api.calls, 'GET', '/courses/my-courses')?.authorization).toBe(
      'Bearer test-token',
    )
  })

  it('creates a course from the form', async () => {
    let courses = [backendTeacherCourse]
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/my-courses',
        respond: () => ({ data: courses }),
      },
      {
        method: 'POST',
        url: '/courses/',
        respond: (config) => {
          const body = config.data as { title: string; description: string }
          const created = {
            ...backendTeacherDraftCourse,
            title: body.title,
            description: body.description,
          }
          courses = [...courses, created]
          return { status: 201, data: created }
        },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/teacher/courses', teacherSession)
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New course' }))
    await user.type(screen.getByLabelText('Title'), 'Academic Writing')
    await user.type(screen.getByLabelText('Description'), 'Write better essays.')
    await user.click(screen.getByRole('button', { name: 'Create course' }))

    await waitFor(() =>
      expect(findCall(api.calls, 'POST', '/courses/')).toBeDefined(),
    )
    const call = findCall(api.calls, 'POST', '/courses/')
    expect(call?.data).toEqual({
      title: 'Academic Writing',
      description: 'Write better essays.',
    })
  })

  it('shows validation errors without submitting an invalid course', async () => {
    const api = mockApi(courseRoutes())
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/teacher/courses', teacherSession)
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New course' }))
    await user.click(screen.getByRole('button', { name: 'Create course' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Title must be between 3 and 200 characters.',
    )
    expect(findCall(api.calls, 'POST', '/courses/')).toBeUndefined()
  })

  it('publishes a draft course and sends the backend payload', async () => {
    const api = mockApi([
      ...courseRoutes([backendTeacherDraftCourse]),
      {
        method: 'PATCH',
        url: `/courses/${backendTeacherDraftCourse.id}`,
        respond: () => ({ data: { ...backendTeacherDraftCourse, is_published: true } }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/teacher/courses', teacherSession)
    expect(await screen.findByText('Business English Draft')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Publish' }))

    await waitFor(() =>
      expect(
        findCall(api.calls, 'PATCH', `/courses/${backendTeacherDraftCourse.id}`)?.data,
      ).toEqual({ is_published: true }),
    )
  })

  it('deletes a course only after confirmation', async () => {
    let courses = [backendTeacherCourse]
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/my-courses',
        respond: () => ({ data: courses }),
      },
      {
        method: 'DELETE',
        url: `/courses/${backendTeacherCourse.id}`,
        respond: () => {
          courses = []
          return { status: 204, data: null }
        },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/teacher/courses', teacherSession)
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(
      await screen.findByText('Create your first course to start adding lessons and quizzes.'),
    ).toBeInTheDocument()
    expect(
      findCall(api.calls, 'DELETE', `/courses/${backendTeacherCourse.id}`),
    ).toBeDefined()
  })
})
