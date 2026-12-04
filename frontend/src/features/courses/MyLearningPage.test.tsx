import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'

import { MyLearningPage } from '@/features/courses/MyLearningPage'
import {
  backendCourse,
  backendCourseProgress,
  backendEnrollment,
} from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'

function renderMyLearning() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <MyLearningPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
})

describe('MyLearningPage', () => {
  it('shows a per-course error and retries only that course', async () => {
    let failProgress = true
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => ({ data: [backendEnrollment] }),
      },
      {
        method: 'GET',
        url: `/courses/${backendEnrollment.course_id}`,
        respond: () => ({ data: backendCourse }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendEnrollment.course_id}`,
        respond: () =>
          failProgress
            ? { status: 404, data: { detail: 'Progress unavailable' } }
            : { data: backendCourseProgress },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderMyLearning()

    expect(await screen.findByText('Progress unavailable')).toBeInTheDocument()
    expect(screen.getByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByText('Grammar')).toBeInTheDocument()
    expect(screen.getByText('B1')).toBeInTheDocument()
    expect(screen.getByText('5 weeks')).toBeInTheDocument()
    expect(screen.getByText('Current learning level: B1')).toBeInTheDocument()
    expect(screen.getByText('Enrolled courses')).toBeInTheDocument()
    expect(screen.getByText('Lessons completed')).toBeInTheDocument()

    failProgress = false
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Completed 2 of 4 lessons')).toBeInTheDocument()
    expect(screen.queryByText('Progress unavailable')).not.toBeInTheDocument()
    expect(screen.getByText('Courses completed')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue learning' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}`,
    )
    expect(
      findCall(api.calls, 'GET', `/enrollments/my-enrollments`),
    ).toBeDefined()
  })

  it('shows an empty state that links back to the catalog', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => ({ data: [] }),
      },
    ])
    restoreApi = api.restore

    renderMyLearning()

    expect(await screen.findByText('No enrolled courses yet')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse courses' })).toHaveAttribute(
      'href',
      '/app/student/catalog',
    )
  })
})
