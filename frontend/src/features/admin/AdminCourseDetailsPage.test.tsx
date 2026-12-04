import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { findCall, mockApi } from '@/test/apiMock'
import { backendAdminCourse } from '@/test/fixtures'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('admin course details', () => {
  it('renders the course fields from the admin list', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/courses',
        respond: () => ({ data: [backendAdminCourse] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(`/app/admin/courses/${backendAdminCourse.id}`, adminSession)

    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Course Details' })).toBeInTheDocument()
    expect(screen.getByText(backendAdminCourse.teacher_id)).toBeInTheDocument()
    expect(screen.getByText('Published')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to courses' })).toHaveAttribute(
      'href',
      '/app/admin/courses',
    )
  })

  it('shows a not-found state for an unknown course', async () => {
    const api = mockApi([
      { method: 'GET', url: '/admin/courses', respond: () => ({ data: [] }) },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin/courses/missing-course', adminSession)

    expect(await screen.findByText('Course not found')).toBeInTheDocument()
  })

  it('publishes a course from its detail page', async () => {
    const draft = { ...backendAdminCourse, is_published: false }
    const api = mockApi([
      { method: 'GET', url: '/admin/courses', respond: () => ({ data: [draft] }) },
      {
        method: 'PATCH',
        url: `/admin/courses/${backendAdminCourse.id}/publish`,
        respond: () => ({ data: backendAdminCourse }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/admin/courses/${backendAdminCourse.id}`, adminSession)
    expect(await screen.findByRole('button', { name: 'Publish course' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Publish course' }))

    expect(await screen.findByText('Course published.')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'PATCH', `/admin/courses/${backendAdminCourse.id}/publish`)?.data,
    ).toEqual({ is_published: true })
  })
})
