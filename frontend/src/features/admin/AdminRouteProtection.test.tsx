import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { mockApi } from '@/test/apiMock'
import {
  adminSession,
  renderLearningRoute,
  studentSession,
  teacherSession,
} from '@/test/learningTestUtils'
import { renderWithRouter } from '@/test/testUtils'

let restoreApi: () => void = () => undefined

const adminPaths = [
  { path: '/app/admin', heading: 'Admin Dashboard' },
  { path: '/app/admin/users', heading: 'User Management' },
  { path: '/app/admin/users/user-id', heading: 'User Details' },
  { path: '/app/admin/courses', heading: 'Course Management' },
  { path: '/app/admin/courses/course-id', heading: 'Course Details' },
  { path: '/app/admin/activity', heading: 'Activity' },
]

function mockAdminReads() {
  const api = mockApi([
    { method: 'GET', url: '/admin/stats', respond: () => ({ data: {} }) },
    { method: 'GET', url: '/admin/users', respond: () => ({ data: [] }) },
    { method: 'GET', url: '/admin/courses', respond: () => ({ data: [] }) },
    { method: 'GET', url: '/admin/submissions', respond: () => ({ data: [] }) },
    { method: 'GET', url: '/admin/quiz-attempts', respond: () => ({ data: [] }) },
  ])
  restoreApi = api.restore
}

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('admin route protection', () => {
  it.each(adminPaths)('allows an admin to open $path directly', async ({ path, heading }) => {
    mockAdminReads()

    renderLearningRoute(path, adminSession)

    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it.each(
    [
      { session: studentSession, heading: 'Course Catalog' },
      { session: teacherSession, heading: 'My Courses' },
    ].flatMap(({ session, heading }) =>
      adminPaths.map(({ path }) => ({ path, session, heading })),
    ),
  )('redirects $session.user.role users away from $path', async ({ path, session, heading }) => {
    renderLearningRoute(path, session)
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('redirects unauthenticated direct navigation to login', () => {
    renderWithRouter('/app/admin/users/user-id')

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })
})
