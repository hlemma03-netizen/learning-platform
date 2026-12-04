import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { mockApi } from '@/test/apiMock'
import { backendCourse, backendQuizSummary } from '@/test/fixtures'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const quizPath = `/app/student/courses/${backendCourse.id}/quizzes`
const courseRoute = {
  method: 'GET' as const,
  url: `/courses/${backendCourse.id}`,
  respond: () => ({ data: backendCourse }),
}

describe('course quizzes', () => {
  it('lists backend-provided published quizzes with requirements and links', async () => {
    const api = mockApi([
      courseRoute,
      {
        method: 'GET',
        url: `/quizzes/student/course/${backendCourse.id}`,
        respond: () => ({ data: [backendQuizSummary] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(quizPath)

    expect(
      await screen.findByRole('heading', { name: 'Quizzes in English Foundations' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Grammar Check' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Up to 2 attempts')).toBeInTheDocument()
    expect(screen.getByText('5 minutes')).toBeInTheDocument()
    expect(
      screen.getByText(/Question count and types are shown before you start/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Review & start quiz' }),
    ).toHaveAttribute('href', `/app/student/quizzes/${backendQuizSummary.id}`)
    expect(screen.getByRole('link', { name: 'Attempt history' })).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendQuizSummary.id}/attempts`,
    )
  })

  it('shows an access-denied state when enrollment is missing', async () => {
    const api = mockApi([
      courseRoute,
      {
        method: 'GET',
        url: `/quizzes/student/course/${backendCourse.id}`,
        respond: () => ({
          status: 403,
          data: { detail: 'You must be enrolled in this course' },
        }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(quizPath)

    expect(await screen.findByRole('heading', { name: 'Quiz access denied' })).toBeInTheDocument()
    expect(screen.getByText('You must be enrolled in this course')).toBeInTheDocument()
  })

  it('explains when no published quizzes are available', async () => {
    restoreApi = mockApi([
      courseRoute,
      {
        method: 'GET',
        url: `/quizzes/student/course/${backendCourse.id}`,
        respond: () => ({ data: [] }),
      },
    ]).restore

    renderLearningRoute(quizPath)

    expect(await screen.findByText('No quizzes available')).toBeInTheDocument()
    expect(
      screen.getByText(/No published quizzes have been added to this course yet/),
    ).toBeInTheDocument()
  })

  it('recovers from a quiz loading error', async () => {
    let failed = true
    restoreApi = mockApi([
      courseRoute,
      {
        method: 'GET',
        url: `/quizzes/student/course/${backendCourse.id}`,
        respond: () =>
          failed
            ? { status: 500, data: { detail: 'Quiz service unavailable' } }
            : { data: [backendQuizSummary] },
      },
    ]).restore
    const user = userEvent.setup()

    renderLearningRoute(quizPath)

    expect(
      await screen.findByRole('heading', { name: 'Unable to load quizzes' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('An unexpected server error occurred. Please try again later.'),
    ).toBeInTheDocument()
    failed = false
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(
      await screen.findByRole('heading', { name: 'Grammar Check' }),
    ).toBeInTheDocument()
  })
})
