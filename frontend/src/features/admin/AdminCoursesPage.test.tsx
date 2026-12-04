import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'
import { backendAdminCourse } from '@/test/fixtures'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

const courses = [
  backendAdminCourse,
  ...Array.from({ length: 9 }, (_, index) => ({
    id: `${String(index + 1).padStart(8, '0')}-0000-4000-8000-000000000000`,
    title: `Course ${index + 1}`,
    description: index === 0 ? 'Advanced grammar' : null,
    teacher_id: '22222222-2222-4222-8222-222222222222',
    is_published: index % 2 === 0,
  })),
]

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function courseRoutes(
  data = courses,
  publish?: MockRoute,
): MockRoute[] {
  return [
    { method: 'GET', url: '/admin/courses', respond: () => ({ data }) },
    ...(publish
      ? [publish]
      : [
          {
            method: 'PATCH',
            url: `/admin/courses/${backendAdminCourse.id}/publish`,
            respond: (config: InternalAxiosRequestConfig) => ({
              data: {
                ...backendAdminCourse,
                is_published: (config.data as { is_published: boolean }).is_published,
              },
            }),
          },
        ]),
  ]
}

function mockCourses(data = courses, publish?: MockRoute) {
  const api = mockApi(courseRoutes(data, publish))
  restoreApi = api.restore
  return api
}

describe('admin courses page', () => {
  it('renders the backend course list with details links', async () => {
    mockCourses()

    renderLearningRoute('/app/admin/courses', adminSession)

    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByText('Course 1')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Details' }).length).toBe(8)
  })

  it('filters courses by search and status', async () => {
    mockCourses()
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/courses', adminSession)
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search courses'), 'Advanced grammar')
    expect(screen.getByText('Course 1')).toBeInTheDocument()
    expect(screen.queryByText('English Foundations')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Status'), 'draft')
    expect(screen.queryByText('Course 1')).not.toBeInTheDocument()
    expect(screen.getByText('No matching courses')).toBeInTheDocument()
  })

  it('paginates the locally loaded course list', async () => {
    mockCourses()
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/courses', adminSession)
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next page' }))

    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    expect(screen.queryByText('English Foundations')).not.toBeInTheDocument()
  })

  it('publishes a draft course with the backend payload', async () => {
    const api = mockCourses([
      backendAdminCourse,
      { ...backendAdminCourse, is_published: false },
    ])
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/courses', adminSession)
    expect(await screen.findAllByRole('button', { name: 'Publish' })).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Publish' }))

    expect(await screen.findByText('Course published.')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'PATCH', `/admin/courses/${backendAdminCourse.id}/publish`)?.data,
    ).toEqual({ is_published: true })
  })

  it('requires confirmation before unpublishing a course', async () => {
    const api = mockCourses()
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/courses', adminSession)
    const unpublishButtons = await screen.findAllByRole('button', { name: 'Unpublish' })
    expect(unpublishButtons.length).toBeGreaterThan(0)

    await user.click(unpublishButtons[0])
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(/Unpublish "English Foundations"/)).toBeInTheDocument()
    expect(
      findCall(api.calls, 'PATCH', `/admin/courses/${backendAdminCourse.id}/publish`),
    ).toBeUndefined()

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows a failed publication mutation', async () => {
    mockCourses(
      [backendAdminCourse, { ...backendAdminCourse, is_published: false }],
      {
        method: 'PATCH',
        url: `/admin/courses/${backendAdminCourse.id}/publish`,
        respond: () => ({ status: 404, data: { detail: 'Course not found' } }),
      },
    )
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/courses', adminSession)
    expect(await screen.findAllByRole('button', { name: 'Publish' })).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Publish' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Course not found')
  })
})
