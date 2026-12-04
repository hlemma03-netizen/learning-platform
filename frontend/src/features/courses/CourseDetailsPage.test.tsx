import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendCourse,
  backendCourseProgress,
  backendEnrollment,
  backendQuizSummary,
  makeBackendLesson,
} from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const coursePath = `/app/student/courses/${backendCourse.id}`
const lessons = [
  makeBackendLesson(),
  makeBackendLesson({
    id: '33333333-3333-4333-8333-333333333334',
    title: 'Past Simple',
    order: 2,
  }),
]

const quizzesRoute = [
  {
    method: 'GET' as const,
    url: `/quizzes/student/course/${backendCourse.id}`,
    respond: () => ({ data: [backendQuizSummary] }),
  },
]

describe('course details and enrollment', () => {
  it('renders API-provided course data and hides lessons until enrolled', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: backendCourse }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(coursePath)

    expect(
      await screen.findByRole('heading', { name: 'English Foundations' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Build core grammar and vocabulary skills.')).toBeInTheDocument()
    expect(screen.getByText('Grammar')).toBeInTheDocument()
    expect(screen.getByText('B1')).toBeInTheDocument()
    expect(screen.getByText('5 weeks')).toBeInTheDocument()
    expect(screen.getByText('Published')).toBeInTheDocument()
    expect(screen.getByText('Enroll to view lessons')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enroll in course' })).toBeInTheDocument()
    expect(screen.queryByText('No course image available')).not.toBeInTheDocument()
    expect(api.calls.some((call) => call.url?.includes('/lessons/student'))).toBe(false)
  })

  it('shows the published badge only when the API marks the course published', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: { ...backendCourse, is_published: false } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(coursePath)

    expect(
      await screen.findByRole('heading', { name: 'English Foundations' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Published')).not.toBeInTheDocument()
  })

  it('shows curriculum and API-provided progress for enrolled students', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: { ...backendCourse, is_enrolled: true } }),
      },
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(coursePath)

    expect(await screen.findByText('Present Simple')).toBeInTheDocument()
    expect(screen.getByText('Past Simple')).toBeInTheDocument()
    expect(screen.getByText('Completed 2 of 4 lessons')).toBeInTheDocument()
    expect(screen.getByText('Grammar Check')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'English Foundations progress' }),
    ).toHaveAttribute('aria-valuenow', '50')
    expect(
      screen.getByRole('link', { name: 'Continue learning' }),
    ).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${lessons[0].id}`,
    )
    expect(screen.getByRole('link', { name: 'View all quizzes' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/quizzes`,
    )
    expect(screen.queryByRole('button', { name: 'Enroll in course' })).not.toBeInTheDocument()
  })

  it('enrolls through the API and refreshes course state', async () => {
    let isEnrolled = false
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: { ...backendCourse, is_enrolled: isEnrolled } }),
      },
      {
        method: 'POST',
        url: `/enrollments/course/${backendCourse.id}`,
        respond: () => {
          isEnrolled = true
          return { status: 201, data: backendEnrollment }
        },
      },
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(coursePath)

    const enrollButton = await screen.findByRole('button', { name: 'Enroll in course' })
    await user.click(enrollButton)

    expect(
      await screen.findByText('You are now enrolled in this course.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('Present Simple')).toBeInTheDocument())
    expect(findCall(api.calls, 'POST', `/enrollments/course/${backendCourse.id}`)).toBeDefined()
    expect(api.calls.filter((call) => call.method === 'POST')).toHaveLength(1)
  })

  it('handles a backend already-enrolled response', async () => {
    let isEnrolled = false
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: { ...backendCourse, is_enrolled: isEnrolled } }),
      },
      {
        method: 'POST',
        url: `/enrollments/course/${backendCourse.id}`,
        respond: () => {
          isEnrolled = true
          return { status: 409, data: { detail: 'Already enrolled in this course' } }
        },
      },
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(coursePath)

    await user.click(await screen.findByRole('button', { name: 'Enroll in course' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'You are already enrolled in this course.',
    )
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Enroll in course' })).not.toBeInTheDocument())
  })

  it('prevents duplicate enrollment submissions', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: backendCourse }),
      },
      {
        method: 'POST',
        url: `/enrollments/course/${backendCourse.id}`,
        respond: () => new Promise(() => undefined),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(coursePath)

    const enrollButton = await screen.findByRole('button', { name: 'Enroll in course' })
    await user.click(enrollButton)
    await user.click(enrollButton)

    expect(api.calls.filter((call) => call.method === 'POST')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Enrolling...' })).toBeDisabled()
  })

  it('shows a lessons error and retries', async () => {
    let attempts = 0
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: { ...backendCourse, is_enrolled: true } }),
      },
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => {
          attempts += 1
          if (attempts === 1) {
            return { status: 500, data: { detail: 'Server error' } }
          }
          return { data: lessons }
        },
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(coursePath)

    expect(await screen.findByText('Unable to load lessons')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Present Simple')).toBeInTheDocument()
    expect(
      api.calls.filter(
        (call) => call.url === `/lessons/student/course/${backendCourse.id}`,
      ),
    ).toHaveLength(2)
  })

  it('keeps the enroll button available after a failed enrollment request', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: backendCourse }),
      },
      {
        method: 'POST',
        url: `/enrollments/course/${backendCourse.id}`,
        respond: () => ({ status: 500, data: { detail: 'Server error' } }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(coursePath)

    await user.click(await screen.findByRole('button', { name: 'Enroll in course' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An unexpected server error occurred. Please try again later.',
    )
    expect(screen.getByRole('button', { name: 'Enroll in course' })).toBeEnabled()
  })

  it('shows a not-found state for invalid course IDs', async () => {
    const api = mockApi([
      ...quizzesRoute,
      {
        method: 'GET',
        url: '/courses/invalid-id',
        respond: () => ({ status: 404, data: { detail: 'Course not found' } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/student/courses/invalid-id')

    expect(
      await screen.findByRole('heading', { name: 'Course not found' }),
    ).toBeInTheDocument()
    expect(api.calls).toHaveLength(1)
  })
})
