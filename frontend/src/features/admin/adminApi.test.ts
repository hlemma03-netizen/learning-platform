import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { isApiError } from '@/lib/api/error'
import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendAdminCourse,
  backendAdminStats,
  backendAdminSubmission,
  backendAdminUser,
  backendAttemptAnswer,
  backendSubmittedQuizAttempt,
} from '@/test/fixtures'

import {
  getAdminAttemptAnswers,
  getAdminCourses,
  getAdminQuizAttempts,
  getAdminStats,
  getAdminSubmissions,
  getAdminUsers,
  updateAdminCoursePublish,
  updateAdminUserRole,
  updateAdminUserStatus,
} from './adminApi'

let restoreApi: () => void = () => undefined

beforeAll(() => {
  installAuthInterceptors()
})

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('admin API', () => {
  it('maps users and sends the authenticated request', async () => {
    const api = mockApi([
      { method: 'GET', url: '/admin/users', respond: () => ({ data: [backendAdminUser] }) },
    ])
    restoreApi = api.restore
    accessTokenStore.set('admin-token')

    const users = await getAdminUsers()

    expect(users).toEqual([
      {
        id: backendAdminUser.id,
        email: backendAdminUser.email,
        firstName: backendAdminUser.first_name,
        lastName: backendAdminUser.last_name,
        role: 'admin',
        isActive: true,
      },
    ])
    expect(findCall(api.calls, 'GET', '/admin/users')?.authorization).toBe('Bearer admin-token')
  })

  it('sends role and status updates with backend field names', async () => {
    const api = mockApi([
      {
        method: 'PATCH',
        url: `/admin/users/${backendAdminUser.id}/role`,
        respond: () => ({ data: { ...backendAdminUser, role: 'teacher' } }),
      },
      {
        method: 'PATCH',
        url: `/admin/users/${backendAdminUser.id}/status`,
        respond: () => ({ data: { ...backendAdminUser, is_active: false } }),
      },
    ])
    restoreApi = api.restore

    const roleResult = await updateAdminUserRole(backendAdminUser.id, 'teacher')
    const statusResult = await updateAdminUserStatus(backendAdminUser.id, false)

    expect(roleResult.role).toBe('teacher')
    expect(statusResult.isActive).toBe(false)
    expect(findCall(api.calls, 'PATCH', `/admin/users/${backendAdminUser.id}/role`)?.data).toEqual({
      role: 'teacher',
    })
    expect(findCall(api.calls, 'PATCH', `/admin/users/${backendAdminUser.id}/status`)?.data).toEqual({
      is_active: false,
    })
  })

  it('maps courses and publication updates', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/courses',
        respond: () => ({ data: [backendAdminCourse] }),
      },
      {
        method: 'PATCH',
        url: `/admin/courses/${backendAdminCourse.id}/publish`,
        respond: () => ({ data: { ...backendAdminCourse, is_published: false } }),
      },
    ])
    restoreApi = api.restore

    const courses = await getAdminCourses()
    const updated = await updateAdminCoursePublish(backendAdminCourse.id, false)

    expect(courses[0].teacherId).toBe(backendAdminCourse.teacher_id)
    expect(updated.isPublished).toBe(false)
    expect(
      findCall(api.calls, 'PATCH', `/admin/courses/${backendAdminCourse.id}/publish`)?.data,
    ).toEqual({ is_published: false })
  })

  it('maps platform statistics and raw activity records', async () => {
    const api = mockApi([
      { method: 'GET', url: '/admin/stats', respond: () => ({ data: backendAdminStats }) },
      {
        method: 'GET',
        url: '/admin/submissions',
        respond: () => ({ data: [backendAdminSubmission] }),
      },
      {
        method: 'GET',
        url: '/admin/quiz-attempts',
        respond: () => ({ data: [backendSubmittedQuizAttempt] }),
      },
      {
        method: 'GET',
        url: `/admin/quiz-attempts/${backendSubmittedQuizAttempt.id}/answers`,
        respond: () => ({ data: [backendAttemptAnswer] }),
      },
    ])
    restoreApi = api.restore

    const stats = await getAdminStats()
    const submissions = await getAdminSubmissions()
    const attempts = await getAdminQuizAttempts()
    const answers = await getAdminAttemptAnswers(backendSubmittedQuizAttempt.id)

    expect(stats.totalUsers).toBe(3)
    expect(stats.publishedCourses).toBe(1)
    expect(submissions[0].assignmentId).toBe(backendAdminSubmission.assignment_id)
    expect(attempts[0].studentId).toBe(backendSubmittedQuizAttempt.student_id)
    expect(answers[0].attemptId).toBe(backendAttemptAnswer.attempt_id)
  })

  it('normalizes backend errors', async () => {
    const api = mockApi([])
    restoreApi = api.restore

    await expect(getAdminUsers()).rejects.toSatisfy(
      (error) => isApiError(error) && error.status === 404,
    )
  })
})
