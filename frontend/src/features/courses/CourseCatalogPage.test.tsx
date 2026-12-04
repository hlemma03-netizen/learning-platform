import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { ENGLISH_CATEGORIES } from '@/features/courses/englishCourseMeta'
import { backendCourse } from '@/test/fixtures'
import { findCall, mockApi } from '@/test/apiMock'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

const secondCourse = {
  ...backendCourse,
  id: '77777777-7777-4777-8777-777777777777',
  title: 'Business English',
  description: [
    'Practice workplace meetings.',
    'Category: Business English',
    'Level: B2',
    'Duration: 4 weeks',
  ].join('\n'),
  is_enrolled: true,
}

function catalogRoute() {
  return {
    method: 'GET' as const,
    url: '/courses/',
    respond: () => ({ data: [backendCourse, secondCourse] }),
  }
}

describe('course catalog', () => {
  it('renders courses from the API with an authenticated request', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore

    renderLearningRoute('/app/student/catalog')

    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Business English' })).toBeInTheDocument()
    expect(screen.getAllByText('Build core grammar and vocabulary skills.')).toHaveLength(1)
    expect(screen.getAllByText('Grammar')).toHaveLength(2)
    expect(screen.getAllByText('B1')).toHaveLength(2)
    expect(screen.getAllByText('Business English')).toHaveLength(3)
    expect(findCall(api.calls, 'GET', '/courses/')?.authorization).toBe(
      'Bearer test-token',
    )
  })

  it('shows a loading skeleton while courses load', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/',
        respond: () => new Promise(() => undefined),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/student/catalog')

    expect(
      screen.getByRole('status', { name: 'Loading courses' }),
    ).toBeInTheDocument()
    await waitFor(() => expect(api.calls).toHaveLength(1))
  })

  it('filters and searches the returned courses', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search courses'), 'Business')
    expect(screen.queryByText('English Foundations')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Business English' })).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Search courses'))
    await user.selectOptions(screen.getByLabelText('Enrollment'), 'enrolled')
    expect(screen.queryByText('English Foundations')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Business English' })).toBeInTheDocument()
  })

  it('filters to courses that are not enrolled', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Enrollment'), 'available')
    expect(screen.getByRole('heading', { name: 'English Foundations' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Business English' })).not.toBeInTheDocument()
  })

  it('offers all English categories and filters by category and level metadata', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    const categoryOptions = within(screen.getByLabelText('Category')).getAllByRole(
      'option',
    )
    expect(categoryOptions.map((option) => option.textContent)).toEqual([
      'All categories',
      ...ENGLISH_CATEGORIES,
      'General English',
    ])
    expect(
      within(screen.getByLabelText('Level'))
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['All levels', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'])

    await user.selectOptions(screen.getByLabelText('Category'), 'Grammar')
    expect(screen.getByRole('heading', { name: 'English Foundations' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Business English' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Category'), 'Business English')
    await user.selectOptions(screen.getByLabelText('Level'), 'B2')
    expect(screen.getByRole('heading', { name: 'Business English' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'English Foundations' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Level'), 'B1')
    expect(screen.getByText('No matching courses')).toBeInTheDocument()
  })

  it('clears search, category, level, enrollment, and sort filters', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search courses'), 'Business')
    await user.selectOptions(screen.getByLabelText('Category'), 'Business English')
    await user.selectOptions(screen.getByLabelText('Level'), 'B2')
    await user.selectOptions(screen.getByLabelText('Enrollment'), 'enrolled')
    await user.selectOptions(screen.getByLabelText('Sort'), 'title-desc')
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.getByLabelText('Search courses')).toHaveValue('')
    expect(screen.getByLabelText('Category')).toHaveValue('all')
    expect(screen.getByLabelText('Level')).toHaveValue('all')
    expect(screen.getByLabelText('Enrollment')).toHaveValue('all')
    expect(screen.getByLabelText('Sort')).toHaveValue('default')
    expect(screen.getByRole('heading', { name: 'English Foundations' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Business English' })).toBeInTheDocument()
  })

  it('shows a no-matches state when filters exclude every course', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search courses'), 'unknown course')
    expect(await screen.findByText('No matching courses')).toBeInTheDocument()
    expect(screen.getByText('Try a different search or filter.')).toBeInTheDocument()
  })

  it('sorts returned courses by title in both directions', async () => {
    const api = mockApi([catalogRoute()])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Sort'), 'title-desc')
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(['English Foundations', 'Business English'])

    await user.selectOptions(screen.getByLabelText('Sort'), 'title-asc')
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(['Business English', 'English Foundations'])
  })

  it('shows an empty state when no courses are published', async () => {
    const api = mockApi([
      { method: 'GET', url: '/courses/', respond: () => ({ data: [] }) },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/student/catalog')

    expect(await screen.findByText('No courses available yet')).toBeInTheDocument()
  })

  it('shows an error state and retries', async () => {
    let attempts = 0
    const api = mockApi([
      {
        method: 'GET',
        url: '/courses/',
        respond: () => {
          attempts += 1
          if (attempts === 1) {
            return { status: 500, data: { detail: 'Server error' } }
          }
          return { data: [backendCourse] }
        },
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An unexpected server error occurred. Please try again later.',
    )
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('English Foundations')).toBeInTheDocument()
    expect(api.calls.filter((call) => call.url === '/courses/')).toHaveLength(2)
  })

  it('navigates from a course card to course details', async () => {
    const api = mockApi([
      catalogRoute(),
      {
        method: 'GET',
        url: `/courses/${backendCourse.id}`,
        respond: () => ({ data: backendCourse }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/student/catalog')
    const link = await screen.findByRole('link', { name: 'View course' })
    expect(link).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}`,
    )

    await user.click(link)
    expect(
      await screen.findByRole('heading', { name: 'English Foundations' }),
    ).toBeInTheDocument()
  })
})
