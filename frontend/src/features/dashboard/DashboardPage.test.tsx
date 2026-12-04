import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import {
  backendCourse,
  backendCourseProgress,
  backendEnrollment,
  backendQuizAttempt,
  backendQuizSummary,
  backendRecentQuizAttempt,
  backendLessonProgress,
  backendTeacherCourse,
  backendTeacherDraftCourse,
  makeBackendLesson,
} from '@/test/fixtures'
import { mockApi } from '@/test/apiMock'
import { renderLearningRoute, teacherSession } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const enrolledCourse = { ...backendCourse, is_enrolled: true }
const dashboardLessons = [
  makeBackendLesson(),
  makeBackendLesson({
    id: '33333333-3333-4333-8333-333333333334',
    title: 'Past Simple',
    order: 2,
  }),
]

function learningRoutes() {
  return [
    {
      method: 'GET',
      url: '/enrollments/my-enrollments',
      respond: () => ({ data: [backendEnrollment] }),
    },
    {
      method: 'GET',
      url: `/courses/${backendCourse.id}`,
      respond: () => ({ data: enrolledCourse }),
    },
    {
      method: 'GET',
      url: `/progress/course/${backendCourse.id}`,
      respond: () => ({ data: backendCourseProgress }),
    },
    {
      method: 'GET',
      url: `/lessons/student/course/${backendCourse.id}`,
      respond: () => ({ data: dashboardLessons }),
    },
    {
      method: 'GET',
      url: `/progress/lesson/${dashboardLessons[0].id}`,
      respond: () => ({
        data: {
          ...backendLessonProgress,
          lesson_id: dashboardLessons[0].id,
          is_completed: true,
          completed_at: '2026-11-21T10:00:00Z',
        },
      }),
    },
    {
      method: 'GET',
      url: `/progress/lesson/${dashboardLessons[1].id}`,
      respond: () => ({
        data: {
          ...backendLessonProgress,
          id: '66666666-6666-4666-8666-666666666667',
          lesson_id: dashboardLessons[1].id,
          is_completed: false,
          completed_at: null,
        },
      }),
    },
    {
      method: 'GET',
      url: `/quizzes/student/course/${backendCourse.id}`,
      respond: () => ({ data: [backendQuizSummary] }),
    },
    {
      method: 'GET',
      url: '/quiz-attempts/my-attempts',
      respond: () => ({ data: [backendQuizAttempt, backendRecentQuizAttempt] }),
    },
  ]
}

describe('student dashboard', () => {
  it('loads enrolled courses, progress, next lesson, and quiz activity', async () => {
    const api = mockApi(learningRoutes())
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard')

    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByText(/Welcome back, Student\./)).toHaveTextContent(
      'You are working at B1 level.',
    )
    expect(screen.getByText('Current level: B1')).toBeInTheDocument()
    expect(screen.getByText('Grammar')).toBeInTheDocument()
    expect(screen.getByText('5 weeks')).toBeInTheDocument()
    expect(screen.getByText('Completed 2 of 4 lessons')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'English Foundations progress' }),
    ).toHaveAttribute('aria-valuenow', '50')
    expect(screen.getByRole('link', { name: 'Continue learning' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}`,
    )
    expect(screen.getByText('Next lesson')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Open lesson' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${dashboardLessons[1].id}`,
    )
    expect(screen.getByRole('link', { name: 'Course quizzes' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/quizzes`,
    )
    expect(screen.getByRole('link', { name: 'View progress' })).toHaveAttribute(
      'href',
      '/app/student/my-learning',
    )
    expect(screen.getByText('Recent quiz activity')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'View attempt' })[0]).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendRecentQuizAttempt.quiz_id}/attempts/${backendRecentQuizAttempt.id}/results`,
    )
  })

  it('shows an empty state when the student has no enrollments', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => ({ data: [] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard')

    expect(await screen.findByText('Start your first course')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Browse courses' })).toHaveLength(2)
  })

  it('navigates from continue learning to course details', async () => {
    const api = mockApi(learningRoutes())
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/dashboard')

    const link = await screen.findByRole('link', { name: 'Continue learning' })
    await user.click(link)

    expect(
      await screen.findByRole('heading', { name: 'English Foundations' }),
    ).toBeInTheDocument()
  })

  it('shows an error state with retry when learning data fails', async () => {
    let attempts = 0
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => {
          attempts += 1
          if (attempts === 1) {
            return { status: 500, data: { detail: 'Server error' } }
          }
          return { data: [] }
        },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/dashboard')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An unexpected server error occurred. Please try again later.',
    )
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Start your first course')).toBeInTheDocument()
  })

  it('shows progress as unavailable without fabricating a percentage', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => ({ data: [backendEnrollment] }),
      },
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: enrolledCourse }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ status: 500, data: { detail: 'Server error' } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard')

    expect(await screen.findByText('Progress unavailable.')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByText(/Completed \d+ of \d+ lessons/)).not.toBeInTheDocument()
    expect(screen.getByText('Next lesson')).toBeInTheDocument()
  })

  it('shows an unavailable summary when the enrolled course cannot be loaded', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/enrollments/my-enrollments',
        respond: () => ({ data: [backendEnrollment] }),
      },
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ status: 404, data: { detail: 'Course not found' } }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard')

    expect(await screen.findByText('Course unavailable')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Continue learning' })).not.toBeInTheDocument()
  })

  it('shows a teacher dashboard with owned course counts', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/my-courses',
        respond: () => ({ data: [backendTeacherCourse, backendTeacherDraftCourse] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/dashboard', teacherSession)

    expect(
      await screen.findByRole('heading', { name: 'Teacher Dashboard' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Total courses')).toBeInTheDocument()
    expect(await screen.findAllByText('Published')).toHaveLength(2)
    expect(screen.getByText('Drafts')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'English Foundations' }),
    ).toHaveAttribute('href', `/app/teacher/courses/${backendTeacherCourse.id}`)
    expect(screen.queryByRole('link', { name: 'Browse courses' })).not.toBeInTheDocument()
  })
})
