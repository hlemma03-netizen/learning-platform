import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { queryKeys } from '@/lib/query/queryKeys'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendCourse,
  backendCourseProgress,
  backendLesson,
  backendLessonProgress,
  makeBackendLesson,
} from '@/test/fixtures'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const currentLesson = makeBackendLesson({
  id: '33333333-3333-4333-8333-333333333334',
  title: 'Past Simple',
  description: 'Describe completed actions.',
  content: 'Use past simple for finished actions.',
  order: 2,
})
const thirdLesson = makeBackendLesson({
  id: '33333333-3333-4333-8333-333333333335',
  title: 'Future Plans',
  order: 3,
})
const lessons = [backendLesson, currentLesson, thirdLesson]
const completedCurrentProgress = {
  ...backendLessonProgress,
  lesson_id: currentLesson.id,
}
const lessonPath = `/app/student/courses/${backendCourse.id}/lessons/${currentLesson.id}`

function learningRoutes(lessonProgress: unknown = null, lesson = currentLesson) {
  return [
    {
      method: 'GET',
      url: `/lessons/student/course/${backendCourse.id}`,
      respond: () => ({ data: lessons }),
    },
    {
      method: 'GET',
      url: `/lessons/student/${lesson.id}`,
      respond: () => ({ data: lesson }),
    },
    {
      method: 'GET',
      url: `/progress/lesson/${lesson.id}`,
      respond: () => ({ data: lessonProgress }),
    },
    {
      method: 'GET',
      url: `/progress/course/${backendCourse.id}`,
      respond: () => ({ data: backendCourseProgress }),
    },
  ]
}

describe('learning environment and lesson progress', () => {
  it('loads the curriculum, lesson content, and navigation', async () => {
    const api = mockApi(learningRoutes())
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(
      await screen.findByRole('heading', { name: 'Past Simple' }, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText('Lesson 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('Use past simple for finished actions.')).toBeInTheDocument()
    expect(screen.getByText('Not completed')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'GET', `/progress/lesson/${currentLesson.id}`),
    ).toBeDefined()
    expect(screen.getByRole('navigation', { name: 'Curriculum' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Lesson 2Past Simple/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Previous lesson' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${backendLesson.id}`,
    )
    expect(screen.getByRole('link', { name: 'Next lesson' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${thirdLesson.id}`,
    )
  })

  it('shows a loading skeleton while lesson data loads', () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/lessons/student/${currentLesson.id}`,
        respond: () => new Promise(() => undefined),
      },
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => new Promise(() => undefined),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(screen.getByRole('status', { name: 'Loading lesson' })).toBeInTheDocument()
  })

  it('navigates to a selected lesson', async () => {
    const api = mockApi([
      ...learningRoutes(),
      {
        method: 'GET',
        url: `/lessons/student/${thirdLesson.id}`,
        respond: () => ({ data: thirdLesson }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${thirdLesson.id}`,
        respond: () => ({ data: null }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(lessonPath)

    const nextLink = await screen.findByRole('link', { name: 'Next lesson' })
    await user.click(nextLink)

    expect(await screen.findByRole('heading', { name: 'Future Plans' })).toBeInTheDocument()
    expect(screen.getByText('Lesson 3 of 3')).toBeInTheDocument()
  })

  it('shows an access error for inaccessible lessons', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/lessons/student/${currentLesson.id}`,
        respond: () => ({ status: 403, data: { detail: 'You must be enrolled in this course' } }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${currentLesson.id}`,
        respond: () => ({ data: null }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(await screen.findByText('Lesson access denied')).toBeInTheDocument()
    expect(
      screen.getByText('You must be enrolled in this course'),
    ).toBeInTheDocument()
    expect(api.calls.some((call) => call.url?.includes('/progress/'))).toBe(false)
  })

  it('rejects lessons that do not belong to the course', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/lessons/student/${currentLesson.id}`,
        respond: () => ({
          data: { ...currentLesson, course_id: '99999999-9999-4999-8999-999999999999' },
        }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${currentLesson.id}`,
        respond: () => ({ data: null }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(await screen.findByText('Lesson not found')).toBeInTheDocument()
    expect(
      screen.getByText('This lesson does not belong to the requested course.'),
    ).toBeInTheDocument()
  })

  it('shows existing completion status', async () => {
    const api = mockApi(learningRoutes(completedCurrentProgress))
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(await screen.findByText('Completed')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lesson completed' })).toBeDisabled()
  })

  it('completes a lesson and invalidates related progress data', async () => {
    let progressAttempts = 0
    const api = mockApi([
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/lessons/student/${currentLesson.id}`,
        respond: () => ({ data: currentLesson }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${currentLesson.id}`,
        respond: () => ({ data: null }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => {
          progressAttempts += 1
          return { data: backendCourseProgress }
        },
      },
      {
        method: 'POST',
        url: `/progress/lesson/${currentLesson.id}/complete`,
        respond: () => ({ data: completedCurrentProgress }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    const { queryClient } = renderLearningRoute(lessonPath)

    await user.click(await screen.findByRole('button', { name: 'Mark lesson complete' }))

    expect(await screen.findByText('Lesson marked complete.')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Lesson completed' })).toBeDisabled(),
    )
    expect(
      findCall(api.calls, 'POST', `/progress/lesson/${currentLesson.id}/complete`),
    ).toBeDefined()
    await waitFor(() => expect(progressAttempts).toBeGreaterThan(1))
    expect(
      queryClient.getQueryData(queryKeys.progress.lesson(currentLesson.id)),
    ).toMatchObject({ isCompleted: true })
  })

  it('does not mark a lesson complete when the request fails', async () => {
    const api = mockApi([
      ...learningRoutes(),
      {
        method: 'POST',
        url: `/progress/lesson/${currentLesson.id}/complete`,
        respond: () => ({ status: 500, data: { detail: 'Server error' } }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(lessonPath)

    await user.click(await screen.findByRole('button', { name: 'Mark lesson complete' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An unexpected server error occurred. Please try again later.',
    )
    expect(screen.getByText('Not completed')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark lesson complete' })).toBeEnabled()
  })

  it('shows progress as unavailable when the progress request fails', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: `/lessons/student/course/${backendCourse.id}`,
        respond: () => ({ data: lessons }),
      },
      {
        method: 'GET',
        url: `/lessons/student/${currentLesson.id}`,
        respond: () => ({ data: currentLesson }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${currentLesson.id}`,
        respond: () => ({ status: 500, data: { detail: 'Server error' } }),
      },
      {
        method: 'GET',
        url: `/progress/course/${backendCourse.id}`,
        respond: () => ({ data: backendCourseProgress }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(await screen.findByText('Progress unavailable.')).toBeInTheDocument()
    expect(screen.getByText('Not completed')).toBeInTheDocument()
  })

  it('shows an honest empty state for lessons without content', async () => {
    const api = mockApi(learningRoutes(null, { ...currentLesson, content: null }))
    restoreApi = api.restore

    renderLearningRoute(lessonPath)

    expect(await screen.findByText('No lesson content provided.')).toBeInTheDocument()
  })

  it('hides the previous link for the first lesson', async () => {
    const api = mockApi(learningRoutes(null, backendLesson))
    restoreApi = api.restore

    renderLearningRoute(
      `/app/student/courses/${backendCourse.id}/lessons/${backendLesson.id}`,
    )

    expect(await screen.findByRole('heading', { name: 'Present Simple' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Previous lesson' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Next lesson' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${currentLesson.id}`,
    )
  })

  it('hides the next link for the last lesson', async () => {
    const api = mockApi(learningRoutes(null, thirdLesson))
    restoreApi = api.restore

    renderLearningRoute(
      `/app/student/courses/${backendCourse.id}/lessons/${thirdLesson.id}`,
    )

    expect(await screen.findByRole('heading', { name: 'Future Plans' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Next lesson' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Previous lesson' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}/lessons/${currentLesson.id}`,
    )
  })

  it('clears completion feedback when navigating to another lesson', async () => {
    const api = mockApi([
      ...learningRoutes(),
      {
        method: 'POST',
        url: `/progress/lesson/${currentLesson.id}/complete`,
        respond: () => ({ data: completedCurrentProgress }),
      },
      {
        method: 'GET',
        url: `/lessons/student/${thirdLesson.id}`,
        respond: () => ({ data: thirdLesson }),
      },
      {
        method: 'GET',
        url: `/progress/lesson/${thirdLesson.id}`,
        respond: () => ({ data: null }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(lessonPath)

    await user.click(await screen.findByRole('button', { name: 'Mark lesson complete' }))
    expect(await screen.findByText('Lesson marked complete.')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Next lesson' }))

    expect(await screen.findByRole('heading', { name: 'Future Plans' })).toBeInTheDocument()
    expect(screen.queryByText('Lesson marked complete.')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark lesson complete' })).toBeEnabled()
  })
})
